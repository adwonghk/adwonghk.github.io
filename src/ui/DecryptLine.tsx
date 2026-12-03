import { useEffect, useState, type ReactNode } from 'react'

const GLYPHS = '0123456789+=*-:/<>[]{}#$%&@'

function renderTokens(line: string): ReactNode {
  if (line.startsWith('$ ')) {
    return (
      <>
        <span className="tok-prompt">$ </span>
        <span className="tok-cmd">{line.slice(2)}</span>
      </>
    )
  }
  if (line.startsWith('[ok]')) {
    return (
      <>
        <span className="tok-ok">[ok]</span>
        <span>{line.slice(4)}</span>
      </>
    )
  }
  if (line.startsWith('[warn]')) {
    return (
      <>
        <span className="tok-warn">[warn]</span>
        <span>{line.slice(6)}</span>
      </>
    )
  }
  if (line.startsWith('[err]')) {
    return (
      <>
        <span className="tok-err">[err]</span>
        <span>{line.slice(5)}</span>
      </>
    )
  }
  if (line.startsWith('> ')) {
    return (
      <>
        <span className="tok-accent">&gt; </span>
        <span className="tok-cmd">{line.slice(2)}</span>
      </>
    )
  }
  if (line.startsWith('- ')) {
    return (
      <>
        <span className="tok-accent">- </span>
        <span>{line.slice(2)}</span>
      </>
    )
  }
  if (line.startsWith('#')) {
    return <span className="tok-comment">{line}</span>
  }
  const commitMatch = line.match(/^(commit\s+\d{4})(\s+.*)$/)
  if (commitMatch) {
    return (
      <>
        <span className="tok-accent">{commitMatch[1]}</span>
        <span>{commitMatch[2]}</span>
      </>
    )
  }
  const lsMatch = line.match(/^(drwxr-xr-x\s+)(\S+)(\s+.*)$/)
  if (lsMatch) {
    return (
      <>
        <span className="tok-comment">{lsMatch[1]}</span>
        <span className="tok-cmd">{lsMatch[2]}</span>
        <span className="tok-ok">{lsMatch[3]}</span>
      </>
    )
  }
  return line
}

/** Terminal line that scrambles left-to-right into crisp, syntax-colored DOM text. */
export default function DecryptLine({
  line,
  delayMs = 0,
  instant = false,
}: {
  line: string
  delayMs?: number
  instant?: boolean
}) {
  const [text, setText] = useState(line)
  const [done, setDone] = useState(() => {
    if (instant) return true
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true
    }
    return false
  })

  useEffect(() => {
    if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(line)
      setDone(true)
      return
    }

    setDone(false)
    setText(line.replace(/\S/g, '·'))

    let raf = 0
    let timer = 0
    const duration = Math.min(420, Math.max(240, 180 + line.length * 4.5))

    const run = () => {
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        const settled = Math.floor(p * line.length)
        let out = ''
        for (let i = 0; i < line.length; i++) {
          const ch = line[i]
          if (ch === ' ' || i < settled) {
            out += ch
          } else if (i < settled + 5) {
            out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
          } else {
            out += ' '
          }
        }
        setText(out)
        if (p < 1) {
          raf = requestAnimationFrame(tick)
        } else {
          setText(line)
          setDone(true)
        }
      }
      raf = requestAnimationFrame(tick)
    }

    timer = window.setTimeout(run, delayMs)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [line, delayMs, instant])

  return (
    <div className="term-line" aria-label={line}>
      {done ? renderTokens(line) : <span className="tok-scramble">{text}</span>}
    </div>
  )
}
