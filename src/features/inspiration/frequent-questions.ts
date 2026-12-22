import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import type { TranslateFn } from '@/lib/i18n/use-translate'

export interface FrequentQuestion {
  question: string
  answer: string
}

export function buildFrequentQuestions(
  occasion: InspirationOccasion,
  t: TranslateFn,
): FrequentQuestion[] {
  const copyValues = toOccasionCopyValues(occasion)
  return [
    {
      question: t('inspiration.faq.when_question', copyValues),
      answer: t('inspiration.faq.when_answer', copyValues),
    },
    {
      question: t('inspiration.faq.what_question', copyValues),
      answer: t('inspiration.faq.what_answer', copyValues),
    },
    {
      question: t('inspiration.faq.account_question'),
      answer: t('inspiration.faq.account_answer'),
    },
  ]
}
