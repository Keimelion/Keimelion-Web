'use client'

import { FeedbackIcon } from '@/components/icons'
import { MoreMenuTones } from '@/components/shared/more-menu'
import type { MoreMenuItem } from '@/components/shared/more-menu'
import { DEFAULT_FEEDBACK_REQUEST, openFeedback } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

export function useFeedbackMenuItem(): MoreMenuItem {
  const t = useTranslate()
  return {
    id: 'feedback',
    label: t('common.account_menu.send_feedback'),
    icon: FeedbackIcon,
    tone: MoreMenuTones.HIGHLIGHT,
    onSelect: () => {
      openFeedback(DEFAULT_FEEDBACK_REQUEST)
    },
  }
}
