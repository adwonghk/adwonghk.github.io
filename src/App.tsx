import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Grain from './ui/Grain'
import ScrambleText from './ui/ScrambleText'
import TerminalStage, { type LogEntry } from './ui/TerminalStage'
import CatLightbox from './ui/CatLightbox'
import CatDeck from './ui/CatDeck'
import ProjectsShowcase from './ui/ProjectsShowcase'
import ArcadeCoinEgg from './ui/ArcadeCoinEgg'
import Coin3D from './ui/Coin3D'
import { playCoinSound, playKonamiSound, playStartSound } from './ui/arcadeSound'
import { CheckIcon, CompassIcon, CopyIcon, ExperienceIcon, GithubIcon, MailIcon } from './ui/Icons'
import { useScrollSpy } from './ui/useScrollSpy'
import { CATS, EXPERIENCE, PROFILE, SECTIONS, STATS } from './data/profile'

const EASE = [0.22, 1, 0.36, 1] as const
const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-8% 0px' },
  transition: { duration: 0.75, ease: EASE },
}

function SectionRail({ activeSection }: { activeSection: string }) {
  return (
    <nav className="section-rail" aria-label="Section navigation">
      {SECTIONS.map((sec) => {
        const active = activeSection === sec.id
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className={`rail-item ${active ? 'rail-item--active' : ''}`}
            aria-label={`${sec.index} ${sec.label}`}
          >
            <span className="rail-label">
              {sec.index} {sec.label}
            </span>
            <span className="rail-dot" aria-hidden="true" />
          </a>
        )
      })}
    </nav>
  )
}

function Hero({ onCopyEmail, copied }: { onCopyEmail: () => void; copied: boolean }) {
  return (
    <section id="about" className="hero" data-scene="about">
      <div className="hero-left">
        <div className="badge">
          <span className="badge-new">LIVE</span>
          <span>status: {PROFILE.status}</span>
        </div>
        <h1 className="hero-title">
          <ScrambleText text="Hi, I'm" className="dim" />
          <br />
          <ScrambleText text={`${PROFILE.name}.`} delay={0.18} />
        </h1>
        <p className="hero-role">{PROFILE.role}</p>
        <p className="hero-bio">{PROFILE.bio}</p>
        <div className="hero-cta">
          <a href="#projects" className="btn btn-solid">
            <CompassIcon />
            <span>Explore work</span>
          </a>
          <button type="button" className="btn btn-ghost" onClick={onCopyEmail}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? 'Email copied' : 'Copy email'}</span>
          </button>
        </div>

        <ul className="hero-metrics">
          {STATS.map((s, i) => (
            <li key={s.label}>
              <ScrambleText text={s.value} className="stat-value" delay={0.35 + i * 0.12} />
              <span className="stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Experience({ activeScene }: { activeScene: string }) {
  return (
    <section id="experience" className="experience">
      <div className="section-head">
        <span className="section-index">01</span>
        <ScrambleText as="h2" text="cat ~/experience" className="section-title" />
      </div>
      <div className="timeline-list">
        {EXPERIENCE.map((e, i) => {
          const isActive = activeScene === `exp-${e.id}`
          return (
            <article
              key={e.id}
              className={`exp ${isActive ? 'exp--active' : ''}`}
              data-scene={`exp-${e.id}`}
            >
              <span className="exp-node" aria-hidden="true" />
              <motion.div className="card exp-card" {...reveal}>
                <div className="exp-meta">
                  <span className="exp-index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="exp-period">{e.period}</span>
                </div>
                <div className="exp-head-row">
                  <span className="exp-badge" aria-hidden="true">
                    <ExperienceIcon kind={e.icon} />
                  </span>
                  <div>
                    <h3 className="exp-role">{e.role}</h3>
                    <div className="exp-company">
                      @{' '}
                      {e.href ? (
                        <a href={e.href} target="_blank" rel="noreferrer" className="link">
                          {e.company}
                        </a>
                      ) : (
                        e.company
                      )}
                    </div>
                  </div>
                </div>
                <p className="exp-summary">{e.summary}</p>
                <ul className="tags">
                  {e.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </motion.div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Cats({
  onSelectCat,
  onShuffleLog,
}: {
  onSelectCat: (index: number) => void
  onShuffleLog: () => void
}) {
  return (
    <section id="cats" className="cats" data-scene="cats">
      <div className="section-head">
        <span className="section-index">03</span>
        <ScrambleText as="h2" text="ps aux | grep cat" className="section-title" />
      </div>
      <p className="section-sub">Because every developer needs a supervisor.</p>
      <CatDeck cats={CATS} onSelectCat={onSelectCat} onShuffleLog={onShuffleLog} />
    </section>
  )
}

function Contact({ onCopyEmail, copied }: { onCopyEmail: () => void; copied: boolean }) {
  return (
    <section id="contact" className="contact" data-scene="contact">
      <div className="section-head">
        <span className="section-index">04</span>
        <span className="section-title-sm">what's next?</span>
      </div>
      <ScrambleText as="h2" text="Get in touch." className="contact-title" />
      <p className="contact-desc">
        Open to new opportunities — let&apos;s build something cool.
      </p>
      <div className="hero-cta">
        <a href={`mailto:${PROFILE.email}`} className="btn btn-solid">
          <MailIcon />
          <span>Say hello</span>
        </a>
        <button type="button" className="btn btn-ghost" onClick={onCopyEmail}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span>{copied ? 'Copied' : 'Copy email'}</span>
        </button>
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
          <GithubIcon />
          <span>github/{PROFILE.handle}</span>
        </a>
      </div>
    </section>
  )
}

const FOOTER_SPARKS = [
  { id: 0, x: -22, y: -18, color: 'var(--amber)' },
  { id: 1, x: 24, y: -16, color: 'var(--green)' },
  { id: 2, x: -16, y: 16, color: 'var(--mint)' },
  { id: 3, x: 20, y: 16, color: 'var(--amber)' },
  { id: 4, x: 0, y: -26, color: 'var(--green)' },
]

function Footer({
  credits,
  arcadeOpen,
  onInsertCoin,
}: {
  credits: number
  arcadeOpen: boolean
  onInsertCoin: () => void
}) {
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const [slotHovered, setSlotHovered] = useState(false)
  const [insertBurst, setInsertBurst] = useState(0)
  const [inserting, setInserting] = useState(false)
  const launchTimerRef = useRef(0)

  useEffect(() => {
    return () => window.clearTimeout(launchTimerRef.current)
  }, [])

  const handleSlotClick = () => {
    if (inserting) return
    setInserting(true)
    setInsertBurst((n) => n + 1)
    playCoinSound(false)
    onInsertCoin()
    window.clearTimeout(launchTimerRef.current)
    launchTimerRef.current = window.setTimeout(() => {
      playStartSound(false)
      window.location.assign(`${import.meta.env.BASE_URL}games/escape-bomb/index.html`)
    }, 680)
  }

  const showCoinCursor = cursor !== null && !arcadeOpen && !inserting

  return (
    <footer
      className={`footer ${showCoinCursor ? 'footer--coin-cursor' : ''}`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setCursor({ x: e.clientX, y: e.clientY })
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') setCursor({ x: e.clientX, y: e.clientY })
      }}
      onPointerLeave={() => {
        setCursor(null)
        setSlotHovered(false)
      }}
    >
      <span>Designed &amp; built by {PROFILE.name} — {new Date().getFullYear()}</span>
      <button
        type="button"
        className={`arcade ${slotHovered ? 'arcade--hot' : ''} ${inserting ? 'arcade--inserting' : ''}`}
        onClick={handleSlotClick}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setSlotHovered(true)
        }}
        onPointerLeave={() => setSlotHovered(false)}
        title="Insert coin to play Escape Bomb"
      >
        <span className="arcade-mini-slot" aria-hidden="true">
          <span className="arcade-mini-slit" />
          <AnimatePresence>
            {inserting && (
              <motion.span
                key={`drop-${insertBurst}`}
                className="arcade-drop-coin"
                initial={{ y: -44, scale: 1.05, rotateY: 0, rotateX: -12, opacity: 1 }}
                animate={{
                  y: [-44, -12, 4],
                  scale: [1.05, 0.9, 0.65],
                  rotateY: [0, 78, 86],
                  rotateX: [-12, 0, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <Coin3D size={28} />
              </motion.span>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {insertBurst > 0 && inserting && (
              <span key={`sparks-${insertBurst}`} className="arcade-mini-sparks">
                {FOOTER_SPARKS.map((s) => (
                  <motion.span
                    key={s.id}
                    className="arcade-spark"
                    style={{ backgroundColor: s.color }}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    animate={{ opacity: 0, x: s.x, y: s.y, scale: 0.2 }}
                    transition={{ duration: 0.48, delay: 0.16, ease: 'easeOut' }}
                  />
                ))}
                <motion.span
                  className="arcade-plus-one"
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: [0, 1, 0], y: -26 }}
                  transition={{ duration: 0.62, delay: 0.14 }}
                >
                  +1 CR
                </motion.span>
              </span>
            )}
          </AnimatePresence>
        </span>
        <span className="arcade-label-text">&gt; insert coin?</span>
        <span className="arcade-cursor" aria-hidden="true">_</span>
        {credits > 0 && (
          <span className="arcade-credit-pill">{String(credits).padStart(2, '0')} CR</span>
        )}
      </button>

      {showCoinCursor && cursor && (
        <div
          className="footer-coin-cursor"
          aria-hidden="true"
          style={{ left: cursor.x, top: cursor.y }}
        >
          <motion.div
            className="footer-coin-rotor"
            animate={
              slotHovered
                ? { scale: 0.94, rotateY: 74, rotateX: 8, rotateZ: -4 }
                : { scale: 1, rotateY: [0, 360], rotateX: [-14, 10, -14], rotateZ: 0 }
            }
            transition={
              slotHovered
                ? { type: 'spring', stiffness: 420, damping: 24 }
                : {
                    rotateY: { duration: 2.6, repeat: Infinity, ease: 'linear' },
                    rotateX: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                    scale: { duration: 0.2 },
                  }
            }
          >
            <Coin3D size={38} />
          </motion.div>
        </div>
      )}
    </footer>
  )
}

export default function App() {
  const { sceneId, activeSection } = useScrollSpy()
  const [activeCatIndex, setActiveCatIndex] = useState<number | null>(null)
  const [catLogs, setCatLogs] = useState<LogEntry[]>([])
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [arcadeOpen, setArcadeOpen] = useState(false)
  const [credits, setCredits] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('adwonghk_arcade_credits')
      const parsed = saved ? parseInt(saved, 10) : 0
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
    } catch {
      return 0
    }
  })

  const logIdRef = useRef(1000)
  const copyTimerRef = useRef(0)
  const toastTimerRef = useRef(0)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const copyEmail = useCallback(() => {
    const finish = () => {
      setCopied(true)
      showToast(`[ok] copied ${PROFILE.email}`)
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PROFILE.email).then(finish).catch(() => {
        const ta = document.createElement('textarea')
        ta.value = PROFILE.email
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
        finish()
      })
    } else {
      finish()
    }
  }, [showToast])

  const handleSelectCat = useCallback((index: number) => {
    setActiveCatIndex(index)
    const cat = CATS[index]
    setCatLogs((prev) => [
      ...prev.slice(-6),
      { id: logIdRef.current++, text: `[warn] pid ${cat.pid}: ${cat.status}` },
    ])
  }, [])

  const handleShuffleCats = useCallback(() => {
    setCatLogs((prev) => [
      ...prev.slice(-6),
      { id: logIdRef.current++, text: `[ok] shuffled ${CATS.length} active cat supervisors` },
    ])
  }, [])

  const clearCatLogs = useCallback(() => setCatLogs([]), [])

  useEffect(() => {
    try {
      window.localStorage.setItem('adwonghk_arcade_credits', String(credits))
    } catch {
      // ignore storage errors
    }
  }, [credits])

  const handleInsertCoin = useCallback(() => {
    setCredits((c) => {
      const next = c + 1
      setCatLogs((prev) => [
        ...prev.slice(-6),
        { id: logIdRef.current++, text: `[arcade] +1 credit inserted (total: ${next})` },
      ])
      if (next === 1) {
        showToast('[arcade] player 1 ready — press start!')
      } else if (next === 5) {
        showToast('[achievement] arcade whale unlocked (5 credits)')
      }
      return next
    })
  }, [showToast])

  const handleSpendCredit = useCallback(() => {
    setCredits((c) => Math.max(0, c - 1))
    setCatLogs((prev) => [
      ...prev.slice(-6),
      { id: logIdRef.current++, text: '[arcade] launching escape-bomb (-1 credit)' },
    ])
  }, [])

  const handleKonami = useCallback(() => {
    setCredits((c) => c + 10)
    setCatLogs((prev) => [
      ...prev.slice(-6),
      { id: logIdRef.current++, text: '[secret] konami code accepted (+10 credits)' },
    ])
    showToast('[secret] konami code! +10 arcade credits')
  }, [showToast])

  // Global Konami code listener when arcade modal is closed
  useEffect(() => {
    if (arcadeOpen) return
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
    let pos = 0

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === seq[pos]) {
        pos += 1
        if (pos === seq.length) {
          pos = 0
          playKonamiSound(false)
          handleKonami()
          setArcadeOpen(true)
        }
      } else {
        pos = key === seq[0] ? 1 : 0
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [arcadeOpen, handleKonami])

  return (
    <>
      <div className="stage" aria-hidden="true">
        <div className="stage-glow" />
        <div className="grid-lines">
          <span />
          <span />
        </div>
      </div>
      <Grain />
      <SectionRail activeSection={activeSection} />
      <TerminalStage
        sceneId={sceneId}
        dockHidden={activeSection === 'projects'}
        externalLogs={catLogs}
        onCopyEmail={copyEmail}
        onClearExternalLogs={clearCatLogs}
        onOpenArcade={() => setArcadeOpen(true)}
      />
      <main className="content">
        <Hero onCopyEmail={copyEmail} copied={copied} />
        <Experience activeScene={sceneId} />
        <ProjectsShowcase />
        <Cats onSelectCat={handleSelectCat} onShuffleLog={handleShuffleCats} />
        <Contact onCopyEmail={copyEmail} copied={copied} />
        <Footer
          credits={credits}
          arcadeOpen={arcadeOpen}
          onInsertCoin={handleInsertCoin}
        />
      </main>
      <CatLightbox
        cats={CATS}
        index={activeCatIndex}
        onClose={() => setActiveCatIndex(null)}
        onChange={setActiveCatIndex}
      />
      <ArcadeCoinEgg
        open={arcadeOpen}
        credits={credits}
        onInsertCoin={handleInsertCoin}
        onSpendCredit={handleSpendCredit}
        onKonami={handleKonami}
        onClose={() => setArcadeOpen(false)}
      />
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
