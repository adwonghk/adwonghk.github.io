import { useEffect, useState } from 'react'
import { SCENES } from '../data/profile'

export interface ScrollSpyState {
  sceneId: string
  activeSection: string
  scrolled: boolean
}

function toSection(sceneId: string): string {
  if (sceneId.startsWith('exp-')) return 'experience'
  return sceneId
}

/** Tracks the active [data-scene] near the viewport center and scroll state. */
export function useScrollSpy(): ScrollSpyState {
  const [state, setState] = useState<ScrollSpyState>({
    sceneId: 'about',
    activeSection: 'about',
    scrolled: false,
  })

  useEffect(() => {
    let raf = 0
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))

    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const mid = vh * 0.45
      let matched = 'about'

      for (const el of els) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= mid && rect.bottom >= mid) {
          const id = el.dataset.scene
          if (id && id in SCENES) matched = id
        }
      }

      // If scrolled near the very bottom, ensure contact is active
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        matched = 'contact'
      }

      const scrolled = window.scrollY > 24
      const activeSection = toSection(matched)

      setState((prev) =>
        prev.sceneId === matched && prev.activeSection === activeSection && prev.scrolled === scrolled
          ? prev
          : { sceneId: matched, activeSection, scrolled }
      )
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return state
}
