import { useEffect, useMemo, useRef, useState } from 'react'
import { addCard, countsOf, dropCard, headerTotals, makeCard, pickCard } from './engine'
import { sampleState } from './sample'
import { STORAGE_KEY, loadState, saveState } from './storage'
import { CLASSES, emptyState, isNonempty, type RiskClass } from './types'
import './App.css'

type Pending = { kind: 'none' } | { kind: 'clear' } | { kind: 'remove'; id: string }
type Notice = { text: string; tone: 'warn' | 'ok' } | null

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#12141c" />
      <path d="M10 22.6 16 8.6 22 22.6" stroke="#8a96d4" strokeWidth="1.35" fill="none" strokeLinejoin="round" />
      <path d="M12.2 17.8h7.6" stroke="#e0b060" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="16" cy="23.4" r="1.4" fill="#e0b060" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [pending, setPending] = useState<Pending>({ kind: 'none' })
  const [notice, setNotice] = useState<Notice>(null)
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState<RiskClass>('high-risk')
  const pendingRef = useRef<Pending>({ kind: 'none' })
  const counts = useMemo(() => countsOf(state), [state])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (pending.kind === 'none') return
    const timer = window.setTimeout(() => {
      pendingRef.current = { kind: 'none' }
      setPending({ kind: 'none' })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function flash(text: string, tone: 'warn' | 'ok' = 'warn') {
    setNotice({ text, tone })
  }

  function resetPending() {
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
  }

  function loadSample() {
    setState(sampleState())
    setPrompt('')
    setAnswer('high-risk')
    resetPending()
    flash('Sample deck loaded. 3 cards · 1 right.', 'ok')
  }

  function requestClear() {
    if (pendingRef.current.kind === 'clear') {
      confirmClear()
      return
    }
    if (!isNonempty(state)) return
    pendingRef.current = { kind: 'clear' }
    setPending({ kind: 'clear' })
    flash('Click Empty deck to clear.')
  }

  function confirmClear(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event?.preventDefault?.()
    event?.stopPropagation?.()
    const next = emptyState()
    saveState(next)
    setState(next)
    setPrompt('')
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
    flash('Deck emptied.', 'ok')
  }

  function requestRemove(id: string) {
    if (pendingRef.current.kind === 'remove' && pendingRef.current.id === id) {
      setState((prev) => dropCard(prev, id))
      resetPending()
      return
    }
    pendingRef.current = { kind: 'remove', id }
    setPending({ kind: 'remove', id })
  }

  function submitCard() {
    const card = makeCard(prompt, answer)
    if (!card) {
      flash('Write a situation first.')
      return
    }
    setState((prev) => addCard(prev, card))
    setPrompt('')
    flash('Card added.', 'ok')
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <h1>ActDrill</h1>
            <p className="tag">Know the risk class.</p>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="ghost" data-testid="sample" onClick={loadSample}>
            Sample
          </button>
          <button
            type="button"
            className="ghost danger"
            data-testid="clear"
            disabled={!isNonempty(state)}
            onClick={requestClear}
          >
            Clear
          </button>
        </div>
      </header>

      {pending.kind === 'clear' ? (
        <button
          type="button"
          className="empty-bar"
          data-testid="empty-deck"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          Empty deck
        </button>
      ) : notice ? (
        <div className={`notice ${notice.tone}`}>{notice.text}</div>
      ) : null}

      {pending.kind === 'clear' && notice ? (
        <button
          type="button"
          className={`notice ${notice.tone}`}
          data-testid="empty-deck-hint"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          {notice.text}
        </button>
      ) : null}

      <p className="blurb">
        Drill EU AI Act risk classes on this machine. Not legal advice. No cloud.
        Stays under {STORAGE_KEY}.
      </p>

      <ul className="counts" aria-label={headerTotals(counts)} data-testid="counts">
        <li>
          <strong data-testid="count-cards">{counts.cards}</strong> {counts.cards === 1 ? 'card' : 'cards'}
        </li>
        <li className="open">
          <strong data-testid="count-right">{counts.right}</strong> right
        </li>
        <li>
          <strong data-testid="count-answered">{counts.answered}</strong> answered
        </li>
      </ul>

      <section className="composer">
        <p className="kicker">Add a card</p>
        <form
          className="gate-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitCard()
          }}
        >
          <label>
            Situation
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={3} data-testid="prompt" placeholder="An HR tool ranks applicants…" />
          </label>
          <label>
            Class
            <select value={answer} onChange={(event) => setAnswer(event.target.value as RiskClass)} data-testid="answer">
              {CLASSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="solid wide" data-testid="add" disabled={!prompt.trim()}>
            Add card
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">Deck</p>
          <p className="hint">Pick a class. Two-click remove.</p>
        </div>
        {state.cards.length === 0 ? (
          <p className="empty">No cards yet.</p>
        ) : (
          <ul className="list" data-testid="cards">
            {state.cards.map((card) => {
              const armed = pending.kind === 'remove' && pending.id === card.id
              const shown = card.picked !== null
              return (
                <li key={card.id} className={`card${shown && card.picked === card.answer ? ' open' : ''}`}>
                  <p className="name">{card.prompt}</p>
                  <div className="row">
                    {CLASSES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`tiny${card.picked === item ? (item === card.answer ? ' yes on' : ' no on') : ''}`}
                        data-testid={`pick-${card.id}-${item}`}
                        onClick={() => setState((prev) => pickCard(prev, card.id, item))}
                      >
                        {item}
                      </button>
                    ))}
                    <button type="button" className={`tiny danger${armed ? ' warn' : ''}`} onClick={() => requestRemove(card.id)}>
                      {armed ? 'Sure?' : 'Remove'}
                    </button>
                  </div>
                  {shown ? <p className="habit">{card.picked === card.answer ? 'Right.' : `Answer: ${card.answer}`}</p> : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="foot">Local only. Not legal advice. Know the risk class.</p>
    </div>
  )
}
