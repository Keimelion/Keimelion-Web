import { fetchLists } from '@/data-access/lists/lists.api'
import { askAboutMoment } from '@/features/feedback/feedback-moments'
import { FeedbackMoments } from '@/lib/feedback'

const ONLY_ONE_LIST = 1

export async function askIfFirstList(): Promise<void> {
  try {
    const { pagination } = await fetchLists({ page: 1, limit: ONLY_ONE_LIST })
    if (pagination.total === ONLY_ONE_LIST) askAboutMoment(FeedbackMoments.FIRST_LIST)
  } catch {
    return
  }
}
