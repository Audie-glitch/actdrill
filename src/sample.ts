import type { AppState } from './types'

export function sampleState(): AppState {
  return {
    cards: [
      {
        id: 'ad-score',
        prompt: 'A public agency scores residents for social benefits using a secret model.',
        answer: 'prohibited',
        picked: null,
      },
      {
        id: 'ad-hire',
        prompt: 'An HR tool ranks job applicants and auto-rejects the bottom half.',
        answer: 'high-risk',
        picked: null,
      },
      {
        id: 'ad-chat',
        prompt: 'A site chatbot writes product copy and must disclose it is not a person.',
        answer: 'limited',
        picked: 'limited',
      },
    ],
  }
}
