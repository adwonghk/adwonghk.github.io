let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  gainPeak = 0.08
) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.01)
}

export function playCoinSound(muted: boolean) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  // Classic 2-note arcade coin chime: B5 -> E6
  playTone(ctx, 987.77, 0, 0.09, 'square', 0.07)
  playTone(ctx, 1318.51, 0.08, 0.28, 'square', 0.07)
}

export function playStartSound(muted: boolean) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((n, i) => playTone(ctx, n, i * 0.065, 0.14, 'square', 0.065))
}

export function playKonamiSound(muted: boolean) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51]
  notes.forEach((n, i) => playTone(ctx, n, i * 0.05, 0.15, 'triangle', 0.1))
}

export function playErrorBuzz(muted: boolean) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  playTone(ctx, 150, 0, 0.12, 'sawtooth', 0.06)
  playTone(ctx, 120, 0.09, 0.16, 'sawtooth', 0.06)
}

export function playTickSound(muted: boolean) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  playTone(ctx, 640, 0, 0.025, 'triangle', 0.04)
}
