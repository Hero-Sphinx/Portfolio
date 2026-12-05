// Synthetic EEG-looking traces for the NeuroLens card art. Purely decorative: no real data is drawn.
// Every wave repeats exactly every `period` units, so a trace drawn twice as wide can scroll left by one period
// and loop with no visible jump.

export interface TraceOptions {
  /** Vertical centre of the trace. */
  baseline: number
  /** Horizontal length of one repeat. */
  period?: number
  /** Number of periods drawn (2 is enough for a seamless scroll). */
  repeats?: number
  /** Sample spacing; smaller is smoother. */
  step?: number
  /** Changes the wave shape so channels don't look identical. */
  seed?: number
  /** Height of the background rhythm. */
  amplitude?: number
  /** Where in each period a short burst of activity sits (0..period), or undefined for none. */
  burstAt?: number
}

/** The trace's height at x. Built only from whole-number harmonics of the period, so f(x) === f(x + period). */
export function traceY(x: number, o: TraceOptions): number {
  const period = o.period ?? 200
  const amp = o.amplitude ?? 6
  const seed = o.seed ?? 0
  const t = (2 * Math.PI * x) / period
  let y =
    amp * Math.sin(5 * t + seed) +
    amp * 0.55 * Math.sin(9 * t + seed * 1.7) +
    amp * 0.3 * Math.sin(17 * t + seed * 2.3)
  if (o.burstAt !== undefined) {
    // Distance to the nearest burst centre, measured around the loop
    const d = ((((x - o.burstAt) % period) + period * 1.5) % period) - period / 2
    y += amp * 3.2 * Math.sin(24 * t) * Math.exp(-((d / 9) ** 2))
  }
  return o.baseline + y
}

/** An SVG path `d` for the trace, from x = 0 to period × repeats. */
export function tracePath(o: TraceOptions): string {
  const period = o.period ?? 200
  const end = period * (o.repeats ?? 2)
  const step = o.step ?? 2
  const parts: string[] = []
  for (let x = 0; x <= end; x += step) {
    parts.push(`${x === 0 ? 'M' : 'L'}${x} ${traceY(x, o).toFixed(1)}`)
  }
  return parts.join('')
}
