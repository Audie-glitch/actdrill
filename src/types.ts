export const CLASSES = ['prohibited', 'high-risk', 'limited'] as const
export type RiskClass = (typeof CLASSES)[number]

export type Card = {
  id: string
  prompt: string
  answer: RiskClass
  picked: RiskClass | null
}

export type AppState = {
  cards: Card[]
}

export function uid(): string {
  return crypto.randomUUID()
}

export function emptyState(): AppState {
  return { cards: [] }
}

export function isNonempty(state: AppState): boolean {
  return state.cards.length > 0
}
