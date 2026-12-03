import { useEffect, useRef, useState, type ElementType } from 'react'

const GLYPHS = '01234567890+=*-:/<>[]#$%&@tx'

/** Text that decodes from random glyphs when it scrolls into view. */
export default function ScrambleText({
  text,
  as: Tag = 'span',
  className,
  delay = 0,
  speed = 1,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  speed?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const [out, setOut] = useState(text)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setOut(text.replace(/\S/g, ' '))
    let raf = 0
    let timer = 0
    const run = () => {
      const t0 = performance.now()
      const total = (300 + text.length * 28) / speed
      const tick = (ms: number) => {
        const p = (ms - t0) / total
        let s = ''
        for (let i = 0; i < text.length; i++) {
          const ch = text[i]
          const reveal = i / text.length
          if (ch === ' ' || p > reveal + 0.25) s += ch
          else if (p > reveal) s += GLYPHS[(Math.random() * GLYPHS.length) | 0]
          else s += '\u00a0'
        }
        setOut(s)
        if (p < 1.3) raf = requestAnimationFrame(tick)
        else setOut(text)
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true
          timer = window.setTimeout(run, delay * 1000)
          io.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [text, delay, speed])

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </Tag>
  )
}
