import type { Metadata } from 'next'
import { FeedbackScreen } from '@/features/feedback/components/feedback-screen'
import { parseFeedbackPageRequest } from '@/features/feedback/feedback.input-schemas'
import { FEEDBACK_SEARCH_PARAM, FEEDBACK_TYPE_PARAM } from '@/lib/feedback'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface FeedbackPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('common.footer.feedback') }
}

export default async function FeedbackPage({
  searchParams,
}: FeedbackPageProps): Promise<React.JSX.Element> {
  const params = await searchParams
  const request = parseFeedbackPageRequest({
    type: readSingleParam(params[FEEDBACK_TYPE_PARAM]),
    query: readSingleParam(params[FEEDBACK_SEARCH_PARAM]),
  })
  return <FeedbackScreen request={request} />
}

function readSingleParam(value: string | string[] | undefined): string | null {
  return typeof value === 'string' ? value : null
}
