import { FeedbackPages } from '@/features/feedback/feedback'
import type { FeedbackPage } from '@/features/feedback/feedback'
import { FeedbackMoments, FeedbackTypes } from '@/lib/feedback'
import type { FeedbackMoment, FeedbackType } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'

export const FEEDBACK_TYPE_LABEL_IDS: Readonly<Record<FeedbackType, MessageId>> = {
  [FeedbackTypes.IDEA]: 'feedback.types.idea',
  [FeedbackTypes.BUG]: 'feedback.types.bug',
  [FeedbackTypes.FRUSTRATION]: 'feedback.types.frustration',
  [FeedbackTypes.OTHER]: 'feedback.types.other',
}

export const FEEDBACK_TYPE_SWATCH_CLASS_NAMES: Readonly<Record<FeedbackType, string>> = {
  [FeedbackTypes.IDEA]: 'bg-paper-lilac',
  [FeedbackTypes.BUG]: 'bg-paper-rose',
  [FeedbackTypes.FRUSTRATION]: 'bg-paper-mustard',
  [FeedbackTypes.OTHER]: 'bg-paper-mint',
}

export const FEEDBACK_PAGE_LABEL_IDS: Readonly<Record<FeedbackPage, MessageId>> = {
  [FeedbackPages.HOME]: 'feedback.pages.home',
  [FeedbackPages.BROWSE]: 'feedback.pages.browse',
  [FeedbackPages.MY_LISTS]: 'feedback.pages.my_lists',
  [FeedbackPages.NEW_LIST]: 'feedback.pages.new_list',
  [FeedbackPages.LIST_EDITOR]: 'feedback.pages.list_editor',
  [FeedbackPages.PRINT]: 'feedback.pages.print',
  [FeedbackPages.PROFILE]: 'feedback.pages.profile',
  [FeedbackPages.PUBLIC_LIST]: 'feedback.pages.public_list',
  [FeedbackPages.RESERVATION]: 'feedback.pages.reservation',
  [FeedbackPages.INVITATION]: 'feedback.pages.invitation',
  [FeedbackPages.ACCOUNT]: 'feedback.pages.account',
  [FeedbackPages.LEGAL]: 'feedback.pages.legal',
  [FeedbackPages.FEEDBACK]: 'feedback.pages.feedback',
  [FeedbackPages.OTHER]: 'feedback.pages.other',
}

export const FEEDBACK_MOMENT_QUESTION_IDS: Readonly<Record<FeedbackMoment, MessageId>> = {
  [FeedbackMoments.FIRST_LIST]: 'feedback.moments.first_list',
  [FeedbackMoments.FIRST_SHARE]: 'feedback.moments.first_share',
  [FeedbackMoments.FIRST_GIFT_FROM_LINK]: 'feedback.moments.first_gift_from_link',
  [FeedbackMoments.RESERVATION]: 'feedback.moments.reservation',
}
