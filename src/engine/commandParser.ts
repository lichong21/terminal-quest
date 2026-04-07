export interface ParsedCommand {
  raw: string
  command: string
  flags: string[]
  args: string[]
  pipes: ParsedCommand[]
  redirects: Redirect[]
}

export interface Redirect {
  type: '>' | '>>' | '<'
  target: string
}

/**
 * Split an input string by pipe characters (|) that are not inside quotes.
 */
function splitByPipes(input: string): string[] {
  const segments: string[] = []
  let current = ''
  let inSingle = false
  let inDouble = false

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]

    if (ch === '\\' && (inSingle || inDouble) && i + 1 < input.length) {
      current += ch + input[i + 1]
      i++
      continue
    }

    if (ch === "'" && !inDouble) {
      inSingle = !inSingle
      current += ch
      continue
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble
      current += ch
      continue
    }

    if (ch === '|' && !inSingle && !inDouble) {
      segments.push(current)
      current = ''
      continue
    }

    current += ch
  }

  segments.push(current)
  return segments
}

/**
 * Tokenize a string by whitespace, respecting quoted substrings.
 * Quotes are stripped from the output tokens, but escaped characters
 * inside quotes are preserved.
 */
function tokenize(input: string): string[] {
  const tokens: string[] = []
  let current = ''
  let inSingle = false
  let inDouble = false
  const trimmed = input.trim()

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]

    // Handle escape sequences inside quotes
    if (ch === '\\' && (inSingle || inDouble) && i + 1 < trimmed.length) {
      current += ch + trimmed[i + 1]
      i++
      continue
    }

    if (ch === "'" && !inDouble) {
      inSingle = !inSingle
      continue
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble
      continue
    }

    if (/\s/.test(ch) && !inSingle && !inDouble) {
      if (current.length > 0) {
        tokens.push(current)
        current = ''
      }
      continue
    }

    current += ch
  }

  if (current.length > 0) {
    tokens.push(current)
  }

  return tokens
}

/**
 * Expand combined short flags like -rn into ['-r', '-n'].
 * Long flags (--something) are returned as-is.
 */
function expandFlags(token: string): string[] {
  if (token.startsWith('--')) {
    return [token]
  }

  // Single short flag like -r
  if (token.length === 2) {
    return [token]
  }

  // Combined short flags like -rn
  return token
    .slice(1)
    .split('')
    .map((ch) => `-${ch}`)
}

const REDIRECT_TOKENS = new Set(['>', '>>', '<'])

/**
 * Parse a single pipe segment (no pipes) into a ParsedCommand.
 * The `raw` field is set to the full original input by the caller.
 */
function parseSegment(segment: string, raw: string): ParsedCommand {
  const tokens = tokenize(segment)

  const command = tokens.length > 0 ? tokens[0] : ''
  const flags: string[] = []
  const args: string[] = []
  const redirects: Redirect[] = []

  let i = 1
  while (i < tokens.length) {
    const token = tokens[i]

    // Redirect operators
    if (REDIRECT_TOKENS.has(token)) {
      const type = token as Redirect['type']
      const target = i + 1 < tokens.length ? tokens[i + 1] : ''
      redirects.push({ type, target })
      i += 2
      continue
    }

    // Flags
    if (token.startsWith('-') && token.length > 1) {
      flags.push(...expandFlags(token))
      i++
      continue
    }

    // Regular argument
    args.push(token)
    i++
  }

  return {
    raw,
    command,
    flags,
    args,
    pipes: [],
    redirects,
  }
}

/**
 * Parse a command-line input string into a structured ParsedCommand.
 *
 * Supports:
 * - Pipe-separated commands (|)
 * - Quoted strings with preserved escaped characters
 * - Combined short flags (-rn becomes -r, -n)
 * - Long flags (--recursive stays as-is)
 * - Redirects (>, >>, <)
 * - Extra whitespace is ignored
 */
export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim()

  if (trimmed.length === 0) {
    return {
      raw: trimmed,
      command: '',
      flags: [],
      args: [],
      pipes: [],
      redirects: [],
    }
  }

  const segments = splitByPipes(trimmed)
  const first = parseSegment(segments[0], trimmed)

  for (let i = 1; i < segments.length; i++) {
    first.pipes.push(parseSegment(segments[i], trimmed))
  }

  return first
}
