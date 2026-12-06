import { MAX_LIST_TITLE_LENGTH } from '@keimelion/sdk/schemas'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n/translate'
import { buildCopyTitle } from './duplicate-list'

const COPY_SUFFIX = ' (copy)'
const GIFT_EMOJI = '🎁'

describe('buildCopyTitle', () => {
  it('adds the copy suffix to a short title', () => {
    expect(buildCopyTitle('Wedding', translate)).toBe('Wedding (copy)')
  })

  it('shortens a long title so the copy title stays within the limit', () => {
    const copyTitle = buildCopyTitle('a'.repeat(MAX_LIST_TITLE_LENGTH), translate)
    expect(copyTitle).toHaveLength(MAX_LIST_TITLE_LENGTH)
    expect(copyTitle.endsWith(COPY_SUFFIX)).toBe(true)
  })

  it('never cuts an emoji in half at the limit', () => {
    const titleRoom = MAX_LIST_TITLE_LENGTH - COPY_SUFFIX.length
    const title = `${'a'.repeat(titleRoom - 1)}${GIFT_EMOJI}`
    const copyTitle = buildCopyTitle(title, translate)
    expect(copyTitle).toBe(`${'a'.repeat(titleRoom - 1)}${COPY_SUFFIX}`)
    expect(copyTitle.length).toBeLessThanOrEqual(MAX_LIST_TITLE_LENGTH)
  })
})
