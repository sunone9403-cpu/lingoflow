import type { SrsCard } from '../types'

// Gentle SM-2 / FSRS-inspired spaced repetition
// Ratings: 1 = 还没印象 (Again), 2 = 有点模糊 (Hard), 3 = 顺畅记住 (Good), 4 = 脱口而出 (Easy)
export type ReviewRating = 1 | 2 | 3 | 4

const DAY_MS = 24 * 60 * 60 * 1000
const MIN_MS = 60 * 1000

export function createSrsCard(word: string, customZh?: string, customNote?: string): SrsCard {
  const now = Date.now()
  return {
    word: word.toLowerCase().trim(),
    addedAt: now,
    dueAt: now,
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    customZh,
    customNote,
  }
}

export function previewNextIntervalLabel(card: SrsCard, rating: ReviewRating): string {
  const next = reviewSrsCard(card, rating, Date.now())
  const diffMs = next.dueAt - Date.now()
  if (diffMs < 60 * MIN_MS) {
    return `${Math.max(1, Math.round(diffMs / MIN_MS))} 分钟`
  }
  const days = Math.max(1, Math.round(diffMs / DAY_MS))
  if (days >= 30) {
    const months = Math.round((days / 30) * 10) / 10
    return `${months} 个月`
  }
  return `${days} 天`
}

export function reviewSrsCard(card: SrsCard, rating: ReviewRating, now = Date.now()): SrsCard {
  let { intervalDays, ease, reps, lapses } = card

  if (rating === 1) {
    // Gentle relearn in 10 minutes without punishing ease too harshly
    lapses += 1
    reps = 0
    intervalDays = 0
    ease = Math.max(1.5, ease - 0.15)
    return {
      ...card,
      intervalDays,
      ease,
      reps,
      lapses,
      dueAt: now + 10 * MIN_MS,
    }
  }

  if (reps === 0) {
    intervalDays = rating === 2 ? 0.5 : rating === 3 ? 1 : 3
  } else if (reps === 1) {
    intervalDays = rating === 2 ? 2 : rating === 3 ? 4 : 7
  } else {
    const mult = rating === 2 ? 1.2 : rating === 3 ? ease : ease * 1.35
    intervalDays = Math.min(365, Math.max(1, Math.round(intervalDays * mult)))
  }

  if (rating === 2) ease = Math.max(1.6, ease - 0.1)
  if (rating === 4) ease = Math.min(3.2, ease + 0.15)
  reps += 1

  const nextDue = intervalDays < 1 ? now + Math.round(intervalDays * DAY_MS) : now + intervalDays * DAY_MS

  return {
    ...card,
    intervalDays,
    ease: Math.round(ease * 100) / 100,
    reps,
    lapses,
    dueAt: nextDue,
  }
}

export function getDueCards(deck: Record<string, SrsCard>, now = Date.now()): SrsCard[] {
  return Object.values(deck)
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
}
