import { describe, it, expect } from 'vitest'
import { IncidentLevel } from '@/engine/incidentLevel'

describe('IncidentLevel', () => {
  it('should start at P3', () => {
    const il = new IncidentLevel()
    expect(il.getLevel()).toBe('P3')
    expect(il.getConsecutiveErrors()).toBe(0)
  })

  it('should not escalate below threshold', () => {
    const il = new IncidentLevel()
    expect(il.recordError()).toBeNull()
    expect(il.recordError()).toBeNull()
    expect(il.getLevel()).toBe('P3')
    expect(il.getConsecutiveErrors()).toBe(2)
  })

  it('should escalate P3 to P2 at 3 consecutive errors', () => {
    const il = new IncidentLevel()
    il.recordError() // 1
    il.recordError() // 2
    const change = il.recordError() // 3 → escalate
    expect(change).not.toBeNull()
    expect(change!.from).toBe('P3')
    expect(change!.to).toBe('P2')
    expect(il.getLevel()).toBe('P2')
    expect(il.getConsecutiveErrors()).toBe(0) // reset after escalation
  })

  it('should escalate P2 to P1 at 5 consecutive errors', () => {
    const il = new IncidentLevel()
    // First escalate to P2
    for (let i = 0; i < 3; i++) il.recordError()
    expect(il.getLevel()).toBe('P2')
    // Now need 5 more for P1
    for (let i = 0; i < 4; i++) {
      expect(il.recordError()).toBeNull()
    }
    const change = il.recordError() // 5th error at P2
    expect(change).not.toBeNull()
    expect(change!.from).toBe('P2')
    expect(change!.to).toBe('P1')
    expect(il.getLevel()).toBe('P1')
  })

  it('should escalate P1 to P0 at 8 consecutive errors', () => {
    const il = new IncidentLevel()
    // Escalate to P2, then P1
    for (let i = 0; i < 3; i++) il.recordError()
    for (let i = 0; i < 5; i++) il.recordError()
    expect(il.getLevel()).toBe('P1')
    // Now need 8 more for P0
    for (let i = 0; i < 7; i++) {
      expect(il.recordError()).toBeNull()
    }
    const change = il.recordError() // 8th error at P1
    expect(change).not.toBeNull()
    expect(change!.from).toBe('P1')
    expect(change!.to).toBe('P0')
    expect(il.getLevel()).toBe('P0')
  })

  it('should not escalate beyond P0', () => {
    const il = new IncidentLevel()
    for (let i = 0; i < 3; i++) il.recordError()  // → P2
    for (let i = 0; i < 5; i++) il.recordError()  // → P1
    for (let i = 0; i < 8; i++) il.recordError()  // → P0
    expect(il.getLevel()).toBe('P0')
    // Many more errors should not change anything
    for (let i = 0; i < 20; i++) {
      expect(il.recordError()).toBeNull()
    }
    expect(il.getLevel()).toBe('P0')
  })

  it('should include NPC reaction in escalation change', () => {
    const il = new IncidentLevel()
    for (let i = 0; i < 2; i++) il.recordError()
    const change = il.recordError()
    expect(change!.npcReaction).toBeDefined()
    expect(change!.npcReaction.npc).toBe('zhang')
    expect(change!.npcReaction.text).toBeTruthy()
  })

  it('should reset consecutive errors', () => {
    const il = new IncidentLevel()
    il.recordError()
    il.recordError()
    il.resetErrors()
    expect(il.getConsecutiveErrors()).toBe(0)
    // Should need 3 more errors to escalate
    il.recordError()
    il.recordError()
    expect(il.getLevel()).toBe('P3')
    il.recordError()
    expect(il.getLevel()).toBe('P2')
  })

  it('should return correct penalty for each level', () => {
    const il = new IncidentLevel()
    expect(il.getPenalty()).toEqual({ extraSteps: 0, xpMultiplier: 1.0 })

    for (let i = 0; i < 3; i++) il.recordError() // → P2
    expect(il.getPenalty()).toEqual({ extraSteps: 1, xpMultiplier: 1.0 })

    for (let i = 0; i < 5; i++) il.recordError() // → P1
    expect(il.getPenalty()).toEqual({ extraSteps: 1, xpMultiplier: 0.5 })

    for (let i = 0; i < 8; i++) il.recordError() // → P0
    expect(il.getPenalty()).toEqual({ extraSteps: 2, xpMultiplier: 0.3, ratingLocked: 'C' })
  })
})
