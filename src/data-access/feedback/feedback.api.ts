import type {
  FeedbackCreateRequestInput,
  FeedbackCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function sendFeedback(
  input: FeedbackCreateRequestInput,
): Promise<FeedbackCreateResponseParsed> {
  return apiClient.feedback.create(input)
}
