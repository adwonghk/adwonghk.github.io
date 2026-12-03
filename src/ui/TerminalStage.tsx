import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CATS, PROFILE, SCENES } from '../data/profile'
import DecryptLine from './DecryptLine'

export interface LogEntry {
  id: number
  text: string
}

const COMMANDS = ['help', 'whoami', 'about', 'exp', 'experience', 'projects', 'ls', 'cats', 'contact', 'email', 'github', 'cat', 'coin', 'play', 'arcade', 'clear']
const QUICK_CHIPS = ['help', 'email', 'cat', 'play'] as const

function TerminalWindow({
  sceneId,
  externalLogs,
  onCopyEmail,
  onClearExternalLogs,
  onOpenArcade,
  onCloseMobile,
  inputRef,
}: {
  sceneId: string
  externalLogs: LogEntry[]
  onCopyEmail: () => void
  onClearExternalLogs: () => void
  onOpenArcade?: () => void
  onCloseMobile?: () => void
  inputRef: React.RefObject<HTMLInputElement>
}) {
  const scene = SCENES[sceneId] ?? SCENES.about
  const [input, setInput] = useState('')
  const [focused, setFocused] = useState(false)
  const [customLogs, setCustomLogs] = useState<LogEntry[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const nextId = useRef(1)
  const bodyRef = useRef<HTMLDivElement>(null)

  // Clear logs when scrolling to a new section so the terminal stays tidy
  useEffect(() => {
    setCustomLogs([])
    onClearExternalLogs()
  }, [sceneId, onClearExternalLogs])

  // Auto-scroll terminal body when logs append
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [customLogs, externalLogs])

  const appendLog = useCallback((lines: string[]) => {
    setCustomLogs((prev) => [
      ...prev.slice(-14),
      ...lines.map((text) => ({ id: nextId.current++, text })),
    ])
  }, [])

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        onCloseMobile?.()
      }
    },
    [onCloseMobile]
  )

  const runCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim()
      if (!trimmed) return
      const cmd = trimmed.toLowerCase()
      setHistory((prev) => [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, 20))
      setHistIdx(-1)
      setInput('')

      const echo = `$ ${trimmed}`
      if (cmd === 'help' || cmd === '?') {
        appendLog([
          echo,
          'commands: whoami, exp, projects, cats, contact',
          'actions : email, github, cat, coin, play, clear',
        ])
        return
      }
      if (cmd === 'clear' || cmd === 'cls') {
        setCustomLogs([])
        onClearExternalLogs()
        return
      }
      if (cmd === 'whoami' || cmd === 'about') {
        scrollToSection('about')
        appendLog([echo, `[ok] jumping to ~/about (${PROFILE.name})`])
        return
      }
      if (cmd === 'exp' || cmd === 'experience') {
        scrollToSection('experience')
        appendLog([echo, '[ok] jumping to ~/experience'])
        return
      }
      if (cmd === 'projects' || cmd === 'ls') {
        scrollToSection('projects')
        appendLog([echo, '[ok] jumping to ~/projects'])
        return
      }
      if (cmd === 'cats') {
        scrollToSection('cats')
        appendLog([echo, '[ok] jumping to ~/home/supervisors'])
        return
      }
      if (cmd === 'contact') {
        scrollToSection('contact')
        appendLog([echo, '[ok] jumping to ~/contact'])
        return
      }
      if (cmd === 'email') {
        onCopyEmail()
        appendLog([echo, `[ok] copied ${PROFILE.email} to clipboard`])
        return
      }
      if (cmd === 'github') {
        window.open(PROFILE.github, '_blank', 'noopener,noreferrer')
        appendLog([echo, `[ok] opening github.com/${PROFILE.handle}`])
        return
      }
      if (cmd === 'cat') {
        const pick = CATS[Math.floor(Math.random() * CATS.length)]
        appendLog([echo, `[warn] pid ${pick.pid}: ${pick.status}`])
        return
      }
      if (cmd === 'coin' || cmd === 'insert coin') {
        onOpenArcade?.()
        onCloseMobile?.()
        appendLog([echo, '[ok] opening coin-op cabinet...'])
        return
      }
      if (cmd === 'play' || cmd === 'arcade' || cmd === 'sudo arcade') {
        window.open(`${import.meta.env.BASE_URL}games/escape-bomb/index.html`, '_blank', 'noopener,noreferrer')
        appendLog([echo, '[ok] launching escape-bomb arcade...'])
        return
      }

      appendLog([echo, `[err] command not found: ${trimmed} — try "help"`])
    },
    [appendLog, onClearExternalLogs, onCloseMobile, onCopyEmail, onOpenArcade, scrollToSection]
  )

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      runCommand(input)
      return
    }
    if (e.key === 'Escape') {
      inputRef.current?.blur()
      onCloseMobile?.()
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const q = input.trim().toLowerCase()
      if (!q) return
      const match = COMMANDS.find((c) => c.startsWith(q))
      if (match) setInput(match)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length === 0) return
      const next = Math.min(history.length - 1, histIdx + 1)
      setHistIdx(next)
      setInput(history[next])
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx <= 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        const next = histIdx - 1
        setHistIdx(next)
        setInput(history[next])
      }
    }
  }

  const combinedLogs = [...customLogs, ...externalLogs]

  return (
    <div
      className="term-window card"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="term-header">
        <div className="term-dots" aria-hidden="true">
          <span className="dot-red" />
          <span className="dot-amber" />
          <span className="dot-green" />
        </div>
        <div className="term-title">adrian@site:{scene.title}</div>
        <div className="term-header-right">
          <span className="term-live">
            <span className="term-live-dot" />
            live cli
          </span>
          {onCloseMobile && (
            <button
              type="button"
              className="term-close"
              aria-label="Close terminal"
              onClick={(e) => {
                e.stopPropagation()
                onCloseMobile()
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="term-body" ref={bodyRef}>
        {scene.lines.map((line, i) => (
          <DecryptLine key={`${sceneId}-${i}`} line={line} delayMs={i * 35} />
        ))}

        {combinedLogs.map((entry) => (
          <DecryptLine key={`log-${entry.id}`} line={entry.text} instant />
        ))}

        <label className="term-prompt-row">
          <span className="tok-prompt">$&nbsp;</span>
          <span className="term-input-wrap">
            <input
              ref={inputRef}
              type="text"
              className="term-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={focused ? '' : 'type "help" or press /'}
              aria-label="Terminal command input"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
            />
            {input.length === 0 && !focused && <span className="term-caret" aria-hidden="true" />}
          </span>
        </label>
      </div>

      <div className="term-footer" onClick={(e) => e.stopPropagation()}>
        <span className="term-hint">press / to type</span>
        <div className="term-chips">
          {QUICK_CHIPS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className="term-chip"
              onClick={() => runCommand(cmd)}
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Responsive stage: fixed frosted terminal on desktop, floating CLI drawer on mobile or when docked stage is hidden. */
export default function TerminalStage({
  sceneId,
  dockHidden = false,
  externalLogs,
  onCopyEmail,
  onClearExternalLogs,
  onOpenArcade,
}: {
  sceneId: string
  dockHidden?: boolean
  externalLogs: LogEntry[]
  onCopyEmail: () => void
  onClearExternalLogs: () => void
  onOpenArcade?: () => void
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const desktopInputRef = useRef<HTMLInputElement>(null)
  const mobileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (dockHidden) desktopInputRef.current?.blur()
  }, [dockHidden])

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA') return
        e.preventDefault()
        if (dockHidden || window.innerWidth < 1024) {
          setMobileOpen(true)
          requestAnimationFrame(() => mobileInputRef.current?.focus())
        } else {
          desktopInputRef.current?.focus()
        }
      } else if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dockHidden, mobileOpen])

  return (
    <>
      <aside
        className={`term-dock ${dockHidden ? 'term-dock--hidden' : ''}`}
        aria-label="Interactive terminal"
        aria-hidden={dockHidden}
      >
        <TerminalWindow
          sceneId={sceneId}
          externalLogs={externalLogs}
          onCopyEmail={onCopyEmail}
          onClearExternalLogs={onClearExternalLogs}
          onOpenArcade={onOpenArcade}
          inputRef={desktopInputRef}
        />
      </aside>

      <button
        type="button"
        className={`term-fab ${dockHidden ? 'term-fab--show' : ''}`}
        onClick={() => setMobileOpen(true)}
        aria-label="Open interactive terminal"
      >
        <span>&gt;_</span> CLI
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="term-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              className="term-sheet"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <TerminalWindow
                sceneId={sceneId}
                externalLogs={externalLogs}
                onCopyEmail={onCopyEmail}
                onClearExternalLogs={onClearExternalLogs}
                onOpenArcade={onOpenArcade}
                onCloseMobile={() => setMobileOpen(false)}
                inputRef={mobileInputRef}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
