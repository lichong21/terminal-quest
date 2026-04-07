import { describe, it, expect } from 'vitest'
import { VirtualFS } from '@/engine/virtualFS'
import type { VirtualFileSystem } from '@/types/level'

const testFS: VirtualFileSystem = {
  directories: {
    '/home/user/': ['docs', 'file.txt', '.hidden'],
    '/home/user/docs/': ['readme.md', 'notes.txt'],
  },
  files: {
    '/home/user/file.txt': 'Hello World\nLine 2\nLine 3',
    '/home/user/.hidden': 'secret',
    '/home/user/docs/readme.md': '# README\n\nThis is a readme.\nLine 4\nLine 5\nLine 6\nLine 7\nLine 8\nLine 9\nLine 10\nLine 11\nLine 12',
    '/home/user/docs/notes.txt': 'Note 1\nNote 2',
  },
  metadata: {
    '/home/user/file.txt': {
      permissions: '-rw-r--r--', owner: 'user', group: 'staff',
      size: '24', modified: 'Jan  1 10:00',
    },
    '/home/user/.hidden': {
      permissions: '-rw-------', owner: 'user', group: 'staff',
      size: '6', modified: 'Jan  2 08:00',
    },
  },
}

describe('VirtualFS', () => {
  it('should return current directory with pwd', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    expect(vfs.pwd()).toBe('/home/user/')
  })

  it('should list directory contents', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.ls()
    expect(result).toContain('docs')
    expect(result).toContain('file.txt')
    // Should not contain hidden files without -a
    expect(result).not.toContain('.hidden')
  })

  it('should show hidden files with -a flag', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.ls(undefined, ['-a'])
    expect(result).toContain('.hidden')
    expect(result).toContain('.')
    expect(result).toContain('..')
  })

  it('should show long format with -l flag', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.ls(undefined, ['-l'])
    expect(result).toContain('-rw-r--r--')
    expect(result).toContain('file.txt')
  })

  it('should list specified path', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.ls('docs')
    expect(result).toContain('readme.md')
    expect(result).toContain('notes.txt')
  })

  it('should return error for non-existent path', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.ls('nonexistent')
    expect(result).toContain('No such file or directory')
  })

  it('should change directory', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.cd('docs')
    expect(result.success).toBe(true)
    expect(vfs.pwd()).toBe('/home/user/docs/')
  })

  it('should handle cd with ..', () => {
    const vfs = new VirtualFS(testFS, '/home/user/docs')
    const result = vfs.cd('..')
    expect(result.success).toBe(true)
    expect(vfs.pwd()).toBe('/home/user/')
  })

  it('should return error for cd to non-existent dir', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.cd('nonexistent')
    expect(result.success).toBe(false)
    expect(result.error).toContain('no such file or directory')
  })

  it('should read file with cat', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.readFile('file.txt', 'cat')
    expect(result).toBe('Hello World\nLine 2\nLine 3')
  })

  it('should read first N lines with head', () => {
    const vfs = new VirtualFS(testFS, '/home/user/docs')
    const result = vfs.readFile('readme.md', 'head', 3)
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toBe('# README')
  })

  it('should read last N lines with tail', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.readFile('file.txt', 'tail', 2)
    const lines = result.split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toBe('Line 2')
    expect(lines[1]).toBe('Line 3')
  })

  it('should return error for non-existent file', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    const result = vfs.readFile('nope.txt', 'cat')
    expect(result).toContain('No such file or directory')
  })

  it('should check existence', () => {
    const vfs = new VirtualFS(testFS, '/home/user')
    expect(vfs.exists('file.txt')).toBe(true)
    expect(vfs.exists('docs')).toBe(true)
    expect(vfs.exists('nope')).toBe(false)
  })
})
