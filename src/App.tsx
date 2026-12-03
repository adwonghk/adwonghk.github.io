import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Grain from './ui/Grain'
import ScrambleText from './ui/ScrambleText'
import TerminalStage, { type LogEntry } from './ui/TerminalStage'
import CatLightbox from './ui/CatLightbox'
import CatDeck from './ui/CatDeck'
import ProjectsShowcase from './ui/ProjectsShowcase'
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

function Footer() {
  return (
    <footer className="footer">
      <span>Designed &amp; built by {PROFILE.name} — {new Date().getFullYear()}</span>
      <a className="arcade" href="/games/escape-bomb/index.html" title="You found the secret arcade">
        &gt; insert coin?
      </a>
    </footer>
  )
}

export default function App() {
  const { sceneId, activeSection } = useScrollSpy()
  const [activeCatIndex, setActiveCatIndex] = useState<number | null>(null)
  const [catLogs, setCatLogs] = useState<LogEntry[]>([])
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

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
      />
      <main className="content">
        <Hero onCopyEmail={copyEmail} copied={copied} />
        <Experience activeScene={sceneId} />
        <ProjectsShowcase />
        <Cats onSelectCat={handleSelectCat} onShuffleLog={handleShuffleCats} />
        <Contact onCopyEmail={copyEmail} copied={copied} />
        <Footer />
      </main>
      <CatLightbox
        cats={CATS}
        index={activeCatIndex}
        onClose={() => setActiveCatIndex(null)}
        onChange={setActiveCatIndex}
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
