import { uid, type AppState, type Card, type RiskClass } from './types'

export function countsOf(state: AppState) {
  const cards = state.cards.length
  const answered = state.cards.filter((card) => card.picked !== null).length
  const right = state.cards.filter((card) => card.picked === card.answer).length
  return { cards, answered, right }
}

export function headerTotals(counts: { cards: number; right: number }) {
  return `${counts.cards} ${counts.cards === 1 ? 'card' : 'cards'} · ${counts.right} right`
}

export function makeCard(prompt: string, answer: RiskClass): Card | null {
  const p = prompt.trim()
  if (!p) return null
  return { id: uid(), prompt: p, answer, picked: null }
}

export function addCard(state: AppState, card: Card): AppState {
  return { ...state, cards: [card, ...state.cards] }
}

export function dropCard(state: AppState, id: string): AppState {
  return { ...state, cards: state.cards.filter((card) => card.id !== id) }
}

export function pickCard(state: AppState, id: string, picked: RiskClass): AppState {
  return {
    ...state,
    cards: state.cards.map((card) => (card.id === id ? { ...card, picked } : card)),
  }
}
