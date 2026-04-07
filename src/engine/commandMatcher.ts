import type { ParsedCommand } from './commandParser'
import type { LevelStep, LevelConfig, CommandPattern, EasterEgg } from '@/types/level'

export type MatchResult =
  | { type: 'correct'; stepId: number; output: string; isBonus: boolean }
  | { type: 'reasonable'; output: string }
  | { type: 'easter_egg'; egg: EasterEgg }
  | { type: 'error'; message: string }

/** Commands that are always available for free exploration */
export const ALWAYS_AVAILABLE = ['ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'clear', 'whoami', 'echo']

/**
 * Strip surrounding quotes (single or double) from a string.
 */
function stripQuotes(s: string): string {
  if (s.length >= 2) {
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
      return s.slice(1, -1)
    }
  }
  return s
}

/**
 * Normalize a path by removing a trailing slash (unless it's the root "/").
 */
function normalizePath(p: string): string {
  if (p.length > 1 && p.endsWith('/')) {
    return p.slice(0, -1)
  }
  return p
}

/**
 * Expand combined short flags like "-la" into ["-l", "-a"].
 * Long flags like "--all" are returned as-is.
 * Non-flag tokens are returned as-is.
 */
function expandFlags(flags: string[]): string[] {
  const result: string[] = []
  for (const flag of flags) {
    if (flag.startsWith('--') || flag.length <= 2) {
      // Long flag or single short flag (e.g. "--all", "-l")
      result.push(flag)
    } else if (flag.startsWith('-')) {
      // Combined short flags like "-la" -> ["-l", "-a"]
      for (let i = 1; i < flag.length; i++) {
        result.push(`-${flag[i]}`)
      }
    } else {
      result.push(flag)
    }
  }
  return result
}

/**
 * Check whether a parsed command matches a single CommandPattern.
 *
 * Rules:
 * - Command name must match exactly.
 * - All requiredFlags must be present (order-insensitive, combined flags expanded).
 * - All requiredArgs must be present (order-insensitive, quote-insensitive, trailing-slash-insensitive).
 * - If pattern has fullPattern (RegExp), it must match the raw input.
 * - If pattern has pipeNext, the next piped segment must match recursively.
 */
function matchPattern(parsed: ParsedCommand, pattern: CommandPattern): boolean {
  // Command name must match exactly
  if (parsed.command !== pattern.command) {
    return false
  }

  // Check fullPattern against raw input
  if (pattern.fullPattern) {
    if (!pattern.fullPattern.test(parsed.raw)) {
      return false
    }
  }

  // Check required flags (order-insensitive)
  if (pattern.requiredFlags && pattern.requiredFlags.length > 0) {
    const expandedParsedFlags = expandFlags(parsed.flags)
    const expandedRequiredFlags = expandFlags(pattern.requiredFlags)

    for (const reqFlag of expandedRequiredFlags) {
      if (!expandedParsedFlags.includes(reqFlag)) {
        return false
      }
    }
  }

  // Check required args (order-insensitive, quote-insensitive, path-trailing-slash-insensitive)
  if (pattern.requiredArgs && pattern.requiredArgs.length > 0) {
    const normalizedParsedArgs = parsed.args.map((a) => normalizePath(stripQuotes(a)))

    for (const reqArg of pattern.requiredArgs) {
      const normalizedReq = normalizePath(stripQuotes(reqArg))
      if (!normalizedParsedArgs.includes(normalizedReq)) {
        return false
      }
    }
  }

  // Check argPattern if present
  if (pattern.argPattern) {
    const argsString = parsed.args.join(' ')
    if (!pattern.argPattern.test(argsString)) {
      return false
    }
  }

  // Check piped command recursively
  if (pattern.pipeNext) {
    if (!parsed.pipes || parsed.pipes.length === 0) {
      return false
    }
    if (!matchPattern(parsed.pipes[0], pattern.pipeNext)) {
      return false
    }
  }

  return true
}

/**
 * Look up the output string for a matched command from step.outputs.
 *
 * Tries keys in order:
 * 1. The raw command string (trimmed)
 * 2. A command+flags pattern (e.g. "ls -la")
 * 3. "default"
 */
function resolveOutput(parsed: ParsedCommand, step: LevelStep): string {
  const raw = parsed.raw.trim()

  // Try raw command first
  if (step.outputs[raw]) {
    return step.outputs[raw]
  }

  // Try command + flags pattern
  const flagsPart = parsed.flags.length > 0 ? ` ${parsed.flags.join(' ')}` : ''
  const argsPart = parsed.args.length > 0 ? ` ${parsed.args.join(' ')}` : ''
  const commandFlagsKey = `${parsed.command}${flagsPart}${argsPart}`.trim()

  if (commandFlagsKey !== raw && step.outputs[commandFlagsKey]) {
    return step.outputs[commandFlagsKey]
  }

  // Try just command + flags (no args)
  if (flagsPart) {
    const commandFlagsOnly = `${parsed.command}${flagsPart}`.trim()
    if (step.outputs[commandFlagsOnly]) {
      return step.outputs[commandFlagsOnly]
    }
  }

  // Fallback to default
  if (step.outputs['default']) {
    return step.outputs['default']
  }

  return ''
}

/**
 * Match a parsed command against the current step, level config, and optional VFS output.
 *
 * Three-layer matching (in priority order):
 * 1. Correct answer matching (correctAnswers + bonusAnswers)
 * 2. Reasonable exploration (ALWAYS_AVAILABLE commands)
 * 3. Easter egg matching
 * 4. Error fallback
 */
export function matchCommand(
  parsed: ParsedCommand,
  step: LevelStep,
  level: LevelConfig,
  vfsOutput?: string
): MatchResult {
  // Layer 1: Correct Answer Matching
  // Check correctAnswers
  for (const pattern of step.correctAnswers) {
    if (matchPattern(parsed, pattern)) {
      const output = resolveOutput(parsed, step)
      return {
        type: 'correct',
        stepId: step.id,
        output,
        isBonus: false,
      }
    }
  }

  // Check bonusAnswers
  if (step.bonusAnswers) {
    for (const pattern of step.bonusAnswers) {
      if (matchPattern(parsed, pattern)) {
        const output = resolveOutput(parsed, step)
        return {
          type: 'correct',
          stepId: step.id,
          output,
          isBonus: true,
        }
      }
    }
  }

  // Layer 2: Reasonable Exploration
  if (ALWAYS_AVAILABLE.includes(parsed.command)) {
    return {
      type: 'reasonable',
      output: vfsOutput ?? `${parsed.command}: command executed`,
    }
  }

  // Layer 3: Easter Egg
  if (level.easterEggs) {
    const rawTrimmed = parsed.raw.trim()
    for (const egg of level.easterEggs) {
      if (rawTrimmed === egg.trigger) {
        return {
          type: 'easter_egg',
          egg,
        }
      }
    }
  }

  // Default: Error
  const message = step.errorFeedback?.generic ?? 'Command not recognized. Try a different approach.'
  return {
    type: 'error',
    message,
  }
}

export { matchPattern }
