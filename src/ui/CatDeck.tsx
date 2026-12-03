import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { CatSupervisor } from '../data/profile'

interface CardPose {
  x: string
  y: string
  rotate: number
  scale: number
  zIndex: number
}

function getSlotPose(slot: number, open: boolean, mobile: boolean, shuffling: boolean): CardPose {
  const isBig = slot % 2 === 1
  const sub = Math.floor(slot / 2)

  // Beat 1 of stacked shuffle: split deck wide enough that packets clear each other (zero z-index pop)
  if (!open && shuffling) {
    const goRight = slot % 2 === 0
    const offset = isBig ? (goRight ? (mobile ? 68 : 80) : mobile ? -68 : -80) : goRight ? 46 : -46
    const yLift = -6 - sub * 3
    return {
      x: `${offset}%`,
      y: `${yLift}%`,
      rotate: goRight ? 10 + sub * 2 : -10 - sub * 2,
      scale: isBig ? 1 : 0.44,
      zIndex: 2 + slot,
    }
  }

  if (!open) {
    if (!isBig) {
      return { x: '0%', y: '0%', rotate: 0, scale: 0.42, zIndex: 1 }
    }
    const restBig: CardPose[] = [
      { x: '-10%', y: '0%', rotate: -1, scale: 1, zIndex: 2 },
      { x: '0%', y: '0%', rotate: 2, scale: 1, zIndex: 3 },
      { x: '-6%', y: '0%', rotate: -3, scale: 1, zIndex: 4 },
      { x: '10%', y: '3%', rotate: 5, scale: 1, zIndex: 5 },
    ]
    return restBig[sub]
  }

  if (isBig) {
    const spreadX = mobile ? [-60, -20, 20, 60] : [-72, -24, 24, 72]
    const spreadY = mobile ? [12, 5, 5, 12] : [14, 6, 6, 14]
    const rot = mobile ? [-20, -7, 7, 20] : [-22, -7, 7, 22]
    return {
      x: `${spreadX[sub]}%`,
      y: `${spreadY[sub]}%`,
      rotate: rot[sub],
      scale: 1,
      zIndex: 2 + sub,
    }
  }

  const lx = mobile ? [75, 68, -75, -68] : [96, 88, -96, -88]
  const ly = mobile ? [-62, 62, -62, 62] : [-66, 66, -66, 66]
  const lrot = [-14, 14, 14, -14]
  return {
    x: `${lx[sub]}%`,
    y: `${ly[sub]}%`,
    rotate: lrot[sub],
    scale: 0.46,
    zIndex: 6,
  }
}

export default function CatDeck({
  cats,
  onSelectCat,
  onShuffleLog,
}: {
  cats: CatSupervisor[]
  onSelectCat: (originalIndex: number) => void
  onShuffleLog?: () => void
}) {
  const [order, setOrder] = useState<number[]>(() => cats.map((_, i) => i))
  const [pinned, setPinned] = useState(false)
  const [hoveredGroup, setHoveredGroup] = useState(false)
  const [hoveredCat, setHoveredCat] = useState<CatSupervisor | null>(null)
  const [shuffling, setShuffling] = useState(false)
  const [mobile, setMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 560 : false))
  const reduced = useReducedMotion()
  const shuffleTimerRef = useRef(0)

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth <= 560)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.clearTimeout(shuffleTimerRef.current)
    }
  }, [])

  const isOpen = pinned || hoveredGroup

  const commitShuffle = () => {
    setOrder((prev) => {
      const next = [...prev]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      if (next[next.length - 1] === prev[prev.length - 1] && next.length > 1) {
        const last = next.length - 1
        ;[next[last], next[1]] = [next[1], next[last]]
      }
      return next
    })
    onShuffleLog?.()
  }

  const handleShuffle = () => {
    if (shuffling) return
    if (isOpen || reduced) {
      commitShuffle()
      return
    }
    // Two-beat poker shuffle: pull packets fully apart, then reorder & slide back together
    setShuffling(true)
    shuffleTimerRef.current = window.setTimeout(() => {
      commitShuffle()
      setShuffling(false)
    }, 280)
  }

  const handleCardClick = (originalIndex: number) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768 && !pinned) {
      setPinned(true)
      return
    }
    onSelectCat(originalIndex)
  }

  const transition = reduced
    ? { duration: 0.15 }
    : shuffling
      ? { type: 'spring' as const, stiffness: 280, damping: 24, mass: 0.7 }
      : { type: 'spring' as const, stiffness: 210, damping: 24, mass: 0.85 }

  return (
    <div className="cat-stage card">
      <div className="cat-deck-wrap">
        <div
          className={`cat-group ${isOpen ? 'cat-group--open' : ''}`}
          onMouseEnter={() => setHoveredGroup(true)}
          onMouseLeave={() => {
            setHoveredGroup(false)
            setHoveredCat(null)
          }}
        >
          {order.map((catIdx, slot) => {
            const cat = cats[catIdx]
            const pose = getSlotPose(slot, isOpen, mobile, shuffling)
            const isCardHovered = hoveredCat?.pid === cat.pid && isOpen

            return (
              <motion.button
                key={cat.pid}
                type="button"
                className={`cat-card ${isCardHovered ? 'cat-card--active' : ''}`}
                initial={false}
                animate={{
                  x: pose.x,
                  y: pose.y,
                  rotate: pose.rotate,
                  scale: isCardHovered ? pose.scale * 1.07 : pose.scale,
                  zIndex: isCardHovered ? 14 : pose.zIndex,
                }}
                transition={transition}
                onClick={() => handleCardClick(catIdx)}
                onMouseEnter={() => setHoveredCat(cat)}
                onFocus={() => setHoveredCat(cat)}
                onBlur={() => setHoveredCat(null)}
                aria-label={`Inspect cat supervisor pid ${cat.pid}: ${cat.status}`}
              >
                <img src={cat.src} alt={`Cat supervisor pid ${cat.pid}`} decoding="async" />
                <span className="cat-card-pid">pid {cat.pid}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="cat-deck-foot">
        <div className="cat-deck-status" aria-live="polite">
          {hoveredCat ? (
            <>
              <span className="tok-ok">[pid {hoveredCat.pid}]</span> {hoveredCat.status}
            </>
          ) : (
            <span className="tok-comment">
              {pinned ? 'click any supervisor to inspect' : 'hover deck to fan out · click any card to inspect'}
            </span>
          )}
        </div>
        <div className="cat-deck-controls">
          <button
            type="button"
            className={`pill cat-ctrl ${pinned ? 'pill--active' : ''}`}
            onClick={() => setPinned((p) => !p)}
          >
            {pinned ? 'Stack' : 'Fan out'}
          </button>
          <button type="button" className="pill cat-ctrl" onClick={handleShuffle}>
            Shuffle
          </button>
        </div>
      </div>
    </div>
  )
}
