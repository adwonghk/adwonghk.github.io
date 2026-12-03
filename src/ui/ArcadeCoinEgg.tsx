import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import {
  playCoinSound,
  playErrorBuzz,
  playKonamiSound,
  playStartSound,
  playTickSound,
} from './arcadeSound'

const SPARKS = [
  { id: 0, x: -34, y: -26, color: 'var(--amber)' },
  { id: 1, x: 36, y: -22, color: 'var(--green)' },
  { id: 2, x: -24, y: 24, color: 'var(--mint)' },
  { id: 3, x: 28, y: 26, color: 'var(--amber)' },
  { id: 4, x: 0, y: -38, color: 'var(--green)' },
  { id: 5, x: -42, y: 4, color: 'var(--coral)' },
  { id: 6, x: 42, y: 2, color: 'var(--mint)' },
]

function getStatusMessage(credits: number, flashError: boolean, konamiActive: boolean): string {
  if (flashError) return 'NO CREDITS! INSERT A COIN FIRST'
  if (konamiActive) return 'KONAMI CODE! +10 BONUS CREDITS'
  if (credits === 0) return 'INSERT COIN TO CONTINUE'
  if (credits === 1) return 'PLAYER 1 READY — PRESS START'
  if (credits === 2) return '2 CREDITS — DOUBLE OR NOTHING'
  if (credits <= 4) return 'YOU ARE REALLY FEEDING THIS MACHINE'
  if (credits <= 9) return 'ACHIEVEMENT: ARCADE WHALE UNLOCKED'
  return 'OKAY YOU PRACTICALLY OWN THE CABINET'
}

export default function ArcadeCoinEgg({
  open,
  credits,
  onInsertCoin,
  onSpendCredit,
  onKonami,
  onClose,
}: {
  open: boolean
  credits: number
  onInsertCoin: () => void
  onSpendCredit: () => void
  onKonami: () => void
  onClose: () => void
}) {
  const [muted, setMuted] = useState(false)
  const [slotHot, setSlotHot] = useState(false)
  const [dropBurst, setDropBurst] = useState(0)
  const [flashError, setFlashError] = useState(false)
  const [konamiActive, setKonamiActive] = useState(false)
  const [launching, setLaunching] = useState(false)

  const slotRef = useRef<HTMLDivElement>(null)
  const errorTimerRef = useRef(0)
  const konamiTimerRef = useRef(0)
  const launchTimerRef = useRef(0)

  const triggerCoinDrop = useCallback(() => {
    playCoinSound(muted)
    setDropBurst((n) => n + 1)
    setFlashError(false)
    onInsertCoin()
  }, [muted, onInsertCoin])

  const handleStart = useCallback(() => {
    if (launching) return
    if (credits <= 0) {
      playErrorBuzz(muted)
      setFlashError(true)
      window.clearTimeout(errorTimerRef.current)
      errorTimerRef.current = window.setTimeout(() => setFlashError(false), 1200)
      return
    }
    playStartSound(muted)
    setLaunching(true)
    onSpendCredit()
    window.clearTimeout(launchTimerRef.current)
    launchTimerRef.current = window.setTimeout(() => {
      setLaunching(false)
      window.open(`${import.meta.env.BASE_URL}games/escape-bomb/index.html`, '_blank', 'noopener,noreferrer')
    }, 360)
  }, [credits, launching, muted, onSpendCredit])

  // Keyboard shortcuts inside the cabinet modal
  useEffect(() => {
    if (!open) return
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
    let pos = 0

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === seq[pos]) {
        pos += 1
        if (pos === seq.length) {
          pos = 0
          playKonamiSound(muted)
          setDropBurst((n) => n + 1)
          setKonamiActive(true)
          onKonami()
          window.clearTimeout(konamiTimerRef.current)
          konamiTimerRef.current = window.setTimeout(() => setKonamiActive(false), 2600)
          return
        }
      } else {
        pos = key === seq[0] ? 1 : 0
      }

      if (e.key === 'c' || e.key === 'C' || e.key === ' ') {
        e.preventDefault()
        triggerCoinDrop()
      } else if (e.key === 'Enter') {
        e.preventDefault()
        handleStart()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleStart, muted, onClose, onKonami, open, triggerCoinDrop])

  useEffect(() => {
    return () => {
      window.clearTimeout(errorTimerRef.current)
      window.clearTimeout(konamiTimerRef.current)
      window.clearTimeout(launchTimerRef.current)
    }
  }, [])

  const isOverSlot = (point: { x: number; y: number }) => {
    const el = slotRef.current
    if (!el) return false
    const rect = el.getBoundingClientRect()
    const pad = 26
    return (
      point.x >= rect.left - pad &&
      point.x <= rect.right + pad &&
      point.y >= rect.top - pad &&
      point.y <= rect.bottom + pad
    )
  }

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const over = isOverSlot(info.point)
    if (over !== slotHot) {
      setSlotHot(over)
      if (over) playTickSound(muted)
    }
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const over = isOverSlot(info.point)
    setSlotHot(false)
    if (over) {
      triggerCoinDrop()
    }
  }

  const statusText = getStatusMessage(credits, flashError, konamiActive)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="arcade-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Secret Arcade Coin Slot"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="arcade-cabinet card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arcade-top">
              <div className="arcade-top-title">
                <span className="arcade-led" aria-hidden="true" />
                <span>ARCADE // COIN-OP TERMINAL</span>
              </div>
              <div className="arcade-top-actions">
                <button
                  type="button"
                  className="arcade-mute"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute arcade sound' : 'Mute arcade sound'}
                >
                  {muted ? 'SFX: OFF' : 'SFX: ON'}
                </button>
                <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close arcade">
                  ×
                </button>
              </div>
            </div>

            <motion.div
              className={`arcade-crt ${flashError ? 'arcade-crt--err' : ''} ${konamiActive ? 'arcade-crt--konami' : ''}`}
              animate={flashError ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.32 }}
            >
              <div className="arcade-scanlines" aria-hidden="true" />
              <div className="arcade-crt-hud">
                <span>GAME: ESCAPE_BOMB</span>
                <span className="arcade-credit-readout">
                  CREDIT {String(credits).padStart(2, '0')}
                </span>
              </div>

              <div className="arcade-crt-stage">
                <motion.div
                  className="arcade-sprite"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden="true"
                >
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
                    <path d="M14 5l2-2m0 0l2 1m-2-1l-1-2" stroke="var(--amber)" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="11" cy="14" r="7" fill="rgba(255, 123, 138, 0.16)" stroke="var(--coral)" strokeWidth="1.6" />
                    <path d="M13.5 7.5L15 6" stroke="var(--amber)" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="8.8" cy="12.5" r="1" fill="var(--ink)" />
                    <circle cx="13.2" cy="12.5" r="1" fill="var(--ink)" />
                    <path d="M9.2 15.8c1 .8 2.6.8 3.6 0" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </motion.div>
                <p className={`arcade-crt-msg ${credits === 0 && !flashError ? 'arcade-blink' : ''}`}>
                  {statusText}
                </p>
              </div>
            </motion.div>

            <div className="arcade-deck">
              <div className="arcade-coin-tray">
                <span className="arcade-deck-label">DRAG OR CLICK COIN</span>
                <div className="arcade-coin-pad">
                  <motion.button
                    type="button"
                    className="arcade-coin"
                    drag
                    dragSnapToOrigin
                    dragElastic={0.18}
                    onDrag={handleDrag}
                    onDragEnd={handleDragEnd}
                    whileHover={{ scale: 1.07, rotate: -4 }}
                    whileTap={{ scale: 0.95 }}
                    whileDrag={{ scale: 1.12, zIndex: 20, cursor: 'grabbing' }}
                    onClick={triggerCoinDrop}
                    aria-label="Insert 25 cent arcade coin"
                  >
                    <span className="arcade-coin-inner">25¢</span>
                  </motion.button>
                </div>
              </div>

              <div className="arcade-arrow" aria-hidden="true">
                →
              </div>

              <div className="arcade-slot-wrap">
                <span className="arcade-deck-label">COIN SLOT</span>
                <div
                  ref={slotRef}
                  className={`arcade-slot ${slotHot ? 'arcade-slot--hot' : ''} ${dropBurst > 0 ? 'arcade-slot--active' : ''}`}
                >
                  <div className="arcade-slot-slit" />
                  <span className="arcade-slot-hint">{slotHot ? 'DROP!' : '25¢'}</span>

                  <AnimatePresence>
                    {dropBurst > 0 && (
                      <div key={dropBurst} className="arcade-sparks" aria-hidden="true">
                        {SPARKS.map((s) => (
                          <motion.span
                            key={s.id}
                            className="arcade-spark"
                            style={{ backgroundColor: s.color }}
                            initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                            animate={{ opacity: 0, x: s.x, y: s.y, scale: 0.2 }}
                            transition={{ duration: 0.52, ease: 'easeOut' }}
                          />
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="arcade-controls">
              <button type="button" className="btn btn-ghost arcade-btn-coin" onClick={triggerCoinDrop}>
                + Insert coin <kbd>C</kbd>
              </button>
              <button
                type="button"
                className={`btn arcade-btn-start ${credits > 0 ? 'arcade-btn-start--ready' : ''}`}
                onClick={handleStart}
              >
                {launching ? 'Launching…' : '▶ Press Start'}
              </button>
            </div>

            <div className="arcade-foot">
              <span>hint: try the konami code (↑↑↓↓←→←→BA)</span>
              <span>esc to exit</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
