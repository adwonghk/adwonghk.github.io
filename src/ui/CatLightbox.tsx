import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { CatSupervisor } from '../data/profile'

export default function CatLightbox({
  cats,
  index,
  onClose,
  onChange,
}: {
  cats: CatSupervisor[]
  index: number | null
  onClose: () => void
  onChange: (nextIndex: number) => void
}) {
  const cat = index !== null ? cats[index] : null

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        onChange((index - 1 + cats.length) % cats.length)
      } else if (e.key === 'ArrowRight') {
        onChange((index + 1) % cats.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cats.length, index, onChange, onClose])

  return (
    <AnimatePresence>
      {cat && index !== null && (
        <motion.div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Cat supervisor pid ${cat.pid}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="lightbox-card card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-bar">
              <span className="lightbox-pid">pid {cat.pid} · supervisor</span>
              <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close modal">
                ×
              </button>
            </div>
            <div className="lightbox-media">
              <AnimatePresence mode="wait">
                <motion.img
                  key={cat.pid}
                  src={cat.src}
                  alt={`Cat supervisor pid ${cat.pid}`}
                  decoding="async"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>
            <div className="lightbox-foot">
              <p className="lightbox-status">
                <span className="tok-warn">[status]</span> {cat.status}
              </p>
              <div className="lightbox-nav">
                <button
                  type="button"
                  className="pill"
                  onClick={() => onChange((index - 1 + cats.length) % cats.length)}
                  aria-label="Previous cat"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() => onChange((index + 1) % cats.length)}
                  aria-label="Next cat"
                >
                  Next →
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
