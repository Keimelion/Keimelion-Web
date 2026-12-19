import { describe, expect, it } from 'vitest'
import { CasseroleIcon, GiftIcon, HeadphonesIcon } from '@/components/icons'
import { getGiftThumbStyle } from '@/lib/gift-thumb'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

describe('getGiftThumbStyle', () => {
  it('gives a category its own tint and icon, whatever the list or the gift', () => {
    expect(getGiftThumbStyle(['small-appliances'])).toEqual({
      paper: OccasionPapers.MUSTARD,
      icon: CasseroleIcon,
    })
    expect(getGiftThumbStyle(['electronics'])).toEqual(getGiftThumbStyle(['audio']))
    expect(getGiftThumbStyle(['electronics']).icon).toBe(HeadphonesIcon)
  })

  it('uses the first category it knows', () => {
    expect(getGiftThumbStyle(['unknown', 'small-appliances']).icon).toBe(CasseroleIcon)
  })

  it('falls back to one fixed tint and the gift icon without a known category', () => {
    expect(getGiftThumbStyle([])).toEqual({ paper: OccasionPapers.LILAC, icon: GiftIcon })
    expect(getGiftThumbStyle(['unknown'])).toEqual(getGiftThumbStyle([]))
  })
})
