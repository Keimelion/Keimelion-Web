import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildListItem, buildSource } from '@/test/list-fixtures'
import { renderWithIntl } from '@/test/test-utils'
import { PublicItemRow } from './components/public-item-row'
import { countShops, getCheapestPrice, getOccasionKickerId, isAddedByHand } from './public-list'

const ITEM_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'

describe('getCheapestPrice', () => {
  it('picks the cheapest priced shop and skips shops without a price', () => {
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Casserole',
      sources: [buildSource('95.00'), buildSource(null), buildSource('89.50')],
    })

    expect(getCheapestPrice(listItem)).toEqual({ amount: 89.5, currency: 'EUR' })
    expect(countShops(listItem)).toBe(3)
  })

  it('compares prices only within the currency of the first priced shop', () => {
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Casserole',
      sources: [buildSource(null), buildSource('100', 'USD'), buildSource('95', 'GBP')],
    })

    expect(getCheapestPrice(listItem)).toEqual({ amount: 100, currency: 'USD' })
  })

  it('returns null when no shop has a price', () => {
    const listItem = buildListItem({ id: ITEM_ID, name: 'Trip', sources: [buildSource(null)] })

    expect(getCheapestPrice(listItem)).toBeNull()
  })
})

describe('isAddedByHand', () => {
  it('is true for an item without any shop', () => {
    expect(isAddedByHand(buildListItem({ id: ITEM_ID, name: 'Trip' }))).toBe(true)
    expect(
      isAddedByHand(buildListItem({ id: ITEM_ID, name: 'Lamp', sources: [buildSource('64')] })),
    ).toBe(false)
  })
})

describe('getOccasionKickerId', () => {
  it('maps known occasions and falls back on the generic kicker', () => {
    expect(getOccasionKickerId('wedding')).toBe('public_list.header.kicker_wedding')
    expect(getOccasionKickerId('retirement')).toBe('public_list.header.kicker_other')
    expect(getOccasionKickerId(null)).toBe('public_list.header.kicker_other')
  })
})

describe('PublicItemRow', () => {
  it('shows the cheapest price, the quantity above one, the note and the action', () => {
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Brass bedside lamp',
      quantityDesired: 2,
      creatorNote: 'the small one',
      sources: [buildSource('64.00'), buildSource('70.00')],
    })

    renderWithIntl(
      <ul>
        <PublicItemRow listItem={listItem} action={<button type="button">Reserve</button>} />
      </ul>,
    )

    expect(screen.getByText('Brass bedside lamp')).toBeInTheDocument()
    expect(screen.getByText('from €64 · ×2')).toBeInTheDocument()
    expect(screen.getByText('“the small one”')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reserve' })).toBeInTheDocument()
  })

  it('leaves the meta line out when there is no price and a single gift wanted', () => {
    renderWithIntl(
      <ul>
        <PublicItemRow listItem={buildListItem({ id: ITEM_ID, name: 'Trip' })} action={null} />
      </ul>,
    )

    expect(screen.queryByText(/from/)).not.toBeInTheDocument()
    expect(screen.queryByText(/×/)).not.toBeInTheDocument()
  })
})
