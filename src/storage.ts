import { CLASSES, emptyState, type AppState, type Card, type RiskClass } from './types'
import { sampleState } from './sample'

export const STORAGE_KEY = 'actdrill-v1'

function isCard(value: unknown): value is Card {
  if (!value || typeof value !== 'object') return false
  const c = value as Card
  const pickedOk = c.picked === null || (CLASSES as readonly string[]).includes(c.picked)
  return (
    typeof c.id === 'string' &&
    typeof c.prompt === 'string' &&
    (CLASSES as readonly string[]).includes(c.answer) &&
    pickedOk
  )
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return sampleState()
    const parsed = JSON.parse(raw) as AppState
    if (!Array.isArray(parsed.cards) || !parsed.cards.every(isCard)) return sampleState()
    return { cards: parsed.cards }
  } catch {
    return sampleState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export { emptyState }
export type { RiskClass }
