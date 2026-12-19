import { promptHistorySchema } from '@/features/feedback/feedback.input-schemas'
import type { PromptHistory } from '@/features/feedback/feedback.input-schemas'
import type { FeedbackMoment } from '@/lib/feedback'

const DAY_MS = 24 * 60 * 60 * 1000
export const PROMPT_COOLDOWN_MS = 7 * DAY_MS
export const FIRST_WEEK_MS = 7 * DAY_MS
const PROMPT_HISTORY_KEY_PREFIX = 'keimelion_feedback_prompts:'

export const EMPTY_PROMPT_HISTORY: PromptHistory = { askedMoments: [], lastPromptAt: null }

export function canPrompt(history: PromptHistory, moment: FeedbackMoment, now: number): boolean {
  if (history.askedMoments.includes(moment)) return false
  return history.lastPromptAt === null || now - history.lastPromptAt >= PROMPT_COOLDOWN_MS
}

export function recordPrompt(
  history: PromptHistory,
  moment: FeedbackMoment,
  now: number,
): PromptHistory {
  return { askedMoments: [...history.askedMoments, moment], lastPromptAt: now }
}

export function recordSkippedMoment(history: PromptHistory, moment: FeedbackMoment): PromptHistory {
  if (history.askedMoments.includes(moment)) return history
  return { ...history, askedMoments: [...history.askedMoments, moment] }
}

export function isWithinFirstWeek(accountCreatedAt: Date, now: number): boolean {
  return now - accountCreatedAt.getTime() < FIRST_WEEK_MS
}

export function readPromptHistory(userId: string): PromptHistory {
  const raw = localStorage.getItem(buildPromptHistoryKey(userId))
  if (raw === null) return EMPTY_PROMPT_HISTORY
  try {
    const parsed = promptHistorySchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : EMPTY_PROMPT_HISTORY
  } catch {
    return EMPTY_PROMPT_HISTORY
  }
}

export function writePromptHistory(userId: string, history: PromptHistory): void {
  localStorage.setItem(buildPromptHistoryKey(userId), JSON.stringify(history))
}

function buildPromptHistoryKey(userId: string): string {
  return `${PROMPT_HISTORY_KEY_PREFIX}${userId}`
}
