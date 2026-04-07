import type { VirtualFileSystem } from '@/types/level'

export class VirtualFS {
  private fs: VirtualFileSystem
  private cwd: string

  constructor(config: VirtualFileSystem, initialPath: string) {
    this.fs = config
    this.cwd = this.ensureTrailingSlash(initialPath)
  }

  /** Return current working directory */
  pwd(): string {
    return this.cwd
  }

  /** Get current working directory */
  getCwd(): string {
    return this.cwd
  }

  /** Resolve relative path to absolute */
  resolvePath(input: string): string {
    let path: string

    if (input.startsWith('/')) {
      path = input
    } else {
      path = this.cwd + input
    }

    // Normalize the path by resolving . and ..
    const parts = path.split('/').filter(Boolean)
    const resolved: string[] = []

    for (const part of parts) {
      if (part === '.') {
        continue
      } else if (part === '..') {
        resolved.pop()
      } else {
        resolved.push(part)
      }
    }

    const absolute = '/' + resolved.join('/')

    // Determine if it's a directory or file
    const asDir = this.ensureTrailingSlash(absolute)
    if (this.fs.directories[asDir] !== undefined) {
      return asDir
    }

    // Check as file
    if (this.fs.files[absolute] !== undefined) {
      return absolute
    }

    // Unknown path: return as-is with trailing slash if the input had one
    // or if it looks like a directory reference
    if (input.endsWith('/')) {
      return asDir
    }

    return absolute
  }

  /** Check if path exists (as dir or file) */
  exists(path: string): boolean {
    const resolved = this.resolvePath(path)
    const asDir = this.ensureTrailingSlash(resolved)
    return (
      this.fs.directories[asDir] !== undefined ||
      this.fs.files[resolved] !== undefined
    )
  }

  /** Simulate ls command */
  ls(path?: string, flags?: string[]): string {
    const flagSet = new Set<string>()
    if (flags) {
      for (const flag of flags) {
        // Expand combined flags like -la into -l and -a
        const stripped = flag.replace(/^-/, '')
        for (const ch of stripped) {
          flagSet.add(ch)
        }
      }
    }

    const showLong = flagSet.has('l')
    const showAll = flagSet.has('a')
    const sortByTime = flagSet.has('t')

    // Determine the target path
    const target = path ? this.resolvePath(path) : this.cwd

    // Check if target is a file
    if (this.fs.files[target] !== undefined) {
      if (showLong) {
        return this.formatLongEntry(target, this.basename(target))
      }
      return this.basename(target)
    }

    // Check if target is a directory
    const dirPath = this.ensureTrailingSlash(target)
    const children = this.fs.directories[dirPath]
    if (children === undefined) {
      const displayPath = path ?? target
      return `ls: cannot access '${displayPath}': No such file or directory`
    }

    let entries = [...children]

    // Filter hidden files (starting with .) unless -a flag
    if (!showAll) {
      entries = entries.filter(name => !name.startsWith('.'))
    }

    // Sort by modified date if -t flag
    if (sortByTime) {
      entries.sort((a, b) => {
        const metaA = this.fs.metadata[dirPath + a] ?? this.fs.metadata[this.ensureTrailingSlash(dirPath + a)]
        const metaB = this.fs.metadata[dirPath + b] ?? this.fs.metadata[this.ensureTrailingSlash(dirPath + b)]
        if (!metaA || !metaB) return 0
        // Parse dates for comparison: modified is like "Jan  2 03:00"
        const dateA = this.parseModifiedDate(metaA.modified)
        const dateB = this.parseModifiedDate(metaB.modified)
        return dateB - dateA // newest first
      })
    }

    // Prepend . and .. if -a flag
    if (showAll) {
      entries = ['.', '..', ...entries]
    }

    if (showLong) {
      const lines = entries.map((name) => {
        if (name === '.' || name === '..') {
          return this.formatSpecialDirEntry(name)
        }
        const fullPath = dirPath + name
        return this.formatLongEntry(fullPath, name)
      })
      return lines.join('\n')
    }

    return entries.join('  ')
  }

  /** Simulate cd command */
  cd(path: string): { success: boolean; newPath: string; error?: string } {
    const resolved = this.resolvePath(path)
    const dirPath = this.ensureTrailingSlash(resolved)

    if (this.fs.directories[dirPath] !== undefined) {
      this.cwd = dirPath
      return { success: true, newPath: this.cwd }
    }

    // Check if it's a file
    if (this.fs.files[resolved] !== undefined) {
      return {
        success: false,
        newPath: this.cwd,
        error: `cd: not a directory: ${path}`,
      }
    }

    return {
      success: false,
      newPath: this.cwd,
      error: `cd: no such file or directory: ${path}`,
    }
  }

  /** Simulate cat/head/tail */
  readFile(
    path: string,
    mode: 'cat' | 'head' | 'tail',
    lines?: number,
  ): string {
    const resolved = this.resolvePath(path)
    const content = this.fs.files[resolved]

    if (content === undefined) {
      const cmd = mode === 'cat' ? 'cat' : mode
      return `${cmd}: ${path}: No such file or directory`
    }

    if (mode === 'cat') {
      return content
    }

    const allLines = content.split('\n')
    const count = lines ?? 10

    if (mode === 'head') {
      return allLines.slice(0, count).join('\n')
    }

    // tail
    return allLines.slice(-count).join('\n')
  }

  // --- Private helpers ---

  private ensureTrailingSlash(path: string): string {
    if (path === '/') return '/'
    return path.endsWith('/') ? path : path + '/'
  }

  private basename(path: string): string {
    const trimmed = path.endsWith('/') ? path.slice(0, -1) : path
    const lastSlash = trimmed.lastIndexOf('/')
    return lastSlash === -1 ? trimmed : trimmed.slice(lastSlash + 1)
  }

  private formatLongEntry(fullPath: string, displayName: string): string {
    // Try both file path and directory path for metadata lookup
    const meta =
      this.fs.metadata[fullPath] ??
      this.fs.metadata[this.ensureTrailingSlash(fullPath)]

    if (!meta) {
      // Fallback for entries without metadata
      const isDir = this.fs.directories[this.ensureTrailingSlash(fullPath)] !== undefined
      const perm = isDir ? 'drwxr-xr-x' : '-rw-r--r--'
      return `${perm}  1 root  root     0 Jan  1 00:00 ${displayName}`
    }

    return `${meta.permissions}  1 ${meta.owner}  ${meta.group}  ${this.padSize(meta.size)} ${meta.modified} ${displayName}`
  }

  private formatSpecialDirEntry(name: string): string {
    return `drwxr-xr-x  1 root  root     0 Jan  1 00:00 ${name}`
  }

  private padSize(size: string): string {
    return size.padStart(5)
  }

  private parseModifiedDate(modified: string): number {
    // Parse strings like "Jan  2 03:00" or "Dec 15 14:30"
    const months: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    }
    const parts = modified.trim().split(/\s+/)
    if (parts.length < 3) return 0

    const month = months[parts[0]] ?? 0
    const day = parseInt(parts[1], 10) || 1
    const timeParts = parts[2].split(':')
    const hour = parseInt(timeParts[0], 10) || 0
    const minute = parseInt(timeParts[1], 10) || 0

    return new Date(2024, month, day, hour, minute).getTime()
  }
}
