import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROJECTS, type Project, type ProjectCategory } from '../data/profile'
import { ProjectMediumIcon } from './Icons'
import ScrambleText from './ScrambleText'

type FilterId = 'all' | ProjectCategory

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: '--all' },
  { id: 'featured', label: '--featured' },
  { id: 'web', label: '--web' },
  { id: 'vr-tools', label: '--vr-tools' },
]

function VoxelCubeIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 5L41 14.5V33.5L24 43L7 33.5V14.5L24 5Z" fill="rgba(255, 211, 107, 0.12)" stroke="#ffd36b" strokeWidth="1.6" />
      <path d="M24 5L41 14.5L24 24L7 14.5L24 5Z" fill="rgba(255, 211, 107, 0.22)" />
      <path d="M24 24V43M24 24L41 14.5M24 24L7 14.5" stroke="#ffd36b" strokeWidth="1.6" />
    </svg>
  )
}

function PhoneMockup({ project }: { project: Project }) {
  return (
    <div className="mockup-phone-stage">
      <div className="phone-float phone-float--left">
        <span className="phone-float-dot" />
        iOS &amp; Android
      </div>
      <div className="mockup-phone">
        <div className="phone-island" aria-hidden="true" />
        <div className="phone-screen">
          {project.image && <img src={project.image} alt={`${project.title} mobile screenshot`} />}
        </div>
      </div>
      <div className="phone-float phone-float--right">
        Launched Jan 2023
      </div>
    </div>
  )
}

function BrowserMockup({ project }: { project: Project }) {
  return (
    <div className="mockup-browser">
      <div className="browser-chrome">
        <div className="term-dots" aria-hidden="true">
          <span className="dot-red" />
          <span className="dot-amber" />
          <span className="dot-green" />
        </div>
        <div className="browser-url">https://{project.urlLabel}</div>
      </div>
      <div className="browser-viewport">
        {project.image && <img src={project.image} alt={`${project.title} web screenshot`} />}
      </div>
    </div>
  )
}

function VrMockup({ project }: { project: Project }) {
  return (
    <div className="mockup-vr">
      <div className="vr-grid" aria-hidden="true" />
      <div className="vr-horizon" aria-hidden="true" />
      <div className="vr-hud vr-hud--tl">6DoF · 90 FPS</div>
      <div className="vr-hud vr-hud--tr">Unity C# · Blender</div>
      <div className="vr-center">
        <span className="vr-award">★ Best FYP Video Award · HKUST</span>
        <a
          href={project.href}
          target="_blank"
          rel="noreferrer"
          className="vr-play"
          aria-label="Watch VR demo video"
        >
          <span className="vr-play-tri" aria-hidden="true" />
        </a>
        <span className="vr-play-label">Watch Demo Video (.mp4)</span>
      </div>
    </div>
  )
}

function InstallerMockup() {
  return (
    <div className="mockup-installer">
      <div className="installer-chrome">
        <div className="term-dots" aria-hidden="true">
          <span className="dot-red" />
          <span className="dot-amber" />
          <span className="dot-green" />
        </div>
        <span className="installer-title">mc-modpack-installer.jar — Java Swing</span>
      </div>
      <div className="installer-body">
        <div className="installer-hero">
          <VoxelCubeIcon />
          <div>
            <div className="installer-app-name">Custom Modpack Sync</div>
            <div className="installer-app-sub">Cross-platform · macOS / Windows / Linux</div>
          </div>
        </div>
        <div className="installer-logs">
          <div>
            <span className="tok-ok">[ok]</span> locate .minecraft directory
          </div>
          <div>
            <span className="tok-ok">[ok]</span> verify custom manifest
          </div>
          <div>
            <span className="tok-ok">[ok]</span> sync modpack jars
          </div>
        </div>
        <div className="installer-progress-wrap">
          <div className="installer-progress-head">
            <span>modpack bundle</span>
            <span className="installer-ready">100% READY</span>
          </div>
          <div className="installer-progress-track">
            <div className="installer-progress-fill" />
          </div>
        </div>
      </div>
    </div>
  )
}

function ProjectVisual({ project }: { project: Project }) {
  switch (project.presentation) {
    case 'phone':
      return <PhoneMockup project={project} />
    case 'browser':
      return <BrowserMockup project={project} />
    case 'vr':
      return <VrMockup project={project} />
    case 'installer':
      return <InstallerMockup />
  }
}

export default function ProjectsShowcase() {
  const [filter, setFilter] = useState<FilterId>('all')
  const [selectedSlug, setSelectedSlug] = useState<string>(PROJECTS[0].slug)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [reducedMotion, setReducedMotion] = useState(false)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'all') return PROJECTS
    return PROJECTS.filter((p) => p.category === filter)
  }, [filter])

  useEffect(() => {
    if (!filtered.some((p) => p.slug === selectedSlug) && filtered.length > 0) {
      setSelectedSlug(filtered[0].slug)
    }
  }, [filtered, selectedSlug])

  const activeIndex = Math.max(
    0,
    filtered.findIndex((p) => p.slug === selectedSlug)
  )
  const activeProject = filtered[activeIndex] ?? PROJECTS[0]

  const stepProject = (delta: number) => {
    if (filtered.length === 0) return
    const next = (activeIndex + delta + filtered.length) % filtered.length
    setSelectedSlug(filtered[next].slug)
  }

  const handleItemKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      const next = (idx + 1) % filtered.length
      setSelectedSlug(filtered[next].slug)
      itemRefs.current[next]?.focus()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const next = (idx - 1 + filtered.length) % filtered.length
      setSelectedSlug(filtered[next].slug)
      itemRefs.current[next]?.focus()
    }
  }

  const handleVisualMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: Number((-ny * 8).toFixed(2)),
      ry: Number((nx * 8).toFixed(2)),
    })
  }

  const handleVisualLeave = () => {
    setTilt({ rx: 0, ry: 0 })
  }

  return (
    <section id="projects" className="projects-section" data-scene="projects">
      <div className="projects-top">
        <div className="section-head">
          <span className="section-index">02</span>
          <ScrambleText as="h2" text="ls ~/projects" className="section-title" />
        </div>

        <div className="proj-filters" role="tablist" aria-label="Filter projects">
          {FILTERS.map((f) => {
            const count = f.id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === f.id).length
            const isActive = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`proj-filter ${isActive ? 'proj-filter--active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                <span>{f.label}</span>
                <span className="proj-filter-count">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div
        className="proj-shell"
        style={{ '--proj-accent': activeProject.accent } as CSSProperties}
      >
        <div className="proj-index" role="listbox" aria-label="Project directory">
          {filtered.map((p, i) => {
            const active = p.slug === activeProject.slug
            const num = String(PROJECTS.findIndex((all) => all.slug === p.slug) + 1).padStart(2, '0')
            return (
              <button
                key={p.slug}
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                type="button"
                role="option"
                aria-selected={active}
                className={`proj-item card ${active ? 'proj-item--active' : ''}`}
                style={{ '--item-accent': p.accent } as CSSProperties}
                onClick={() => setSelectedSlug(p.slug)}
                onKeyDown={(e) => handleItemKeyDown(e, i)}
              >
                {active && (
                  <motion.span
                    layoutId="proj-active-bar"
                    className="proj-active-bar"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <div className="proj-item-row">
                  <div className="proj-item-thumb" aria-hidden="true">
                    {p.image ? (
                      <img src={p.image} alt="" decoding="async" />
                    ) : (
                      <ProjectMediumIcon presentation={p.presentation} />
                    )}
                  </div>
                  <div className="proj-item-info">
                    <div className="proj-item-meta">
                      <span className="proj-item-num">
                        {num} · {p.year}
                      </span>
                      <span className="proj-item-kind">{p.kind}</span>
                    </div>
                    <div className="proj-item-title">{p.title}</div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div className="proj-stage card">
          <div className="proj-stage-bar">
            <span className="proj-stage-cmd">$ open ~/projects/{activeProject.slug}</span>
            <div className="proj-stage-nav">
              <span className="proj-counter">
                {String(activeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="proj-nav-btn"
                onClick={() => stepProject(-1)}
                aria-label="Previous project"
              >
                ←
              </button>
              <button
                type="button"
                className="proj-nav-btn"
                onClick={() => stepProject(1)}
                aria-label="Next project"
              >
                →
              </button>
            </div>
          </div>

          <div
            className="proj-visual"
            onMouseMove={handleVisualMove}
            onMouseLeave={handleVisualLeave}
          >
            <div className="proj-visual-glow" aria-hidden="true" />
            <div
              className="proj-tilt"
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    }
              }
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.slug}
                  className="proj-visual-inner"
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02, y: -6, filter: 'blur(6px)' }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProjectVisual project={activeProject} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.slug}
              className="proj-details"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="proj-details-head">
                <div>
                  <div className="proj-details-kicker">
                    <span>{activeProject.kind}</span>
                    <span>·</span>
                    <span>{activeProject.year}</span>
                    <span>·</span>
                    <span>{activeProject.previewMeta}</span>
                  </div>
                  <h3 className="proj-details-title">{activeProject.title}</h3>
                </div>
                <a
                  href={activeProject.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-solid proj-cta"
                >
                  {activeProject.ctaLabel}
                </a>
              </div>
              <p className="proj-details-desc">{activeProject.desc}</p>
              <ul className="tags">
                {activeProject.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
