import { describe, expect, it } from 'vitest'
import { tracePath, traceY } from '~/utils/eeg'

describe('EEG card traces', () => {
  it('repeats exactly every period, so the scroll loops without a jump', () => {
    const o = { baseline: 100, seed: 1.3, burstAt: 120 }
    for (const x of [0, 13, 77, 120, 199]) {
      expect(traceY(x + 200, o)).toBeCloseTo(traceY(x, o), 6)
    }
  })

  it('stays near its baseline and grows only around the burst', () => {
    const calm = { baseline: 50, amplitude: 6 }
    for (let x = 0; x < 200; x += 5) expect(Math.abs(traceY(x, calm) - 50)).toBeLessThanOrEqual(6 * 1.85)
    const burst = { ...calm, burstAt: 100 }
    const peak = Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(traceY(80 + i, burst) - 50)))
    expect(peak).toBeGreaterThan(12)
  })

  it('draws a path across two periods', () => {
    const d = tracePath({ baseline: 10, step: 50 })
    expect(d.startsWith('M0 ')).toBe(true)
    expect(d.split('L')).toHaveLength(9)
    expect(d).toContain('L400 ')
  })
})
