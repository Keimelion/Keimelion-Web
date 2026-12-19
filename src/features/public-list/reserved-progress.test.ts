import { describe, expect, it } from 'vitest'
import { buildListItem } from '@/test/list-fixtures'
import { getReservedProgress } from './reserved-progress'

const NONE: ReadonlySet<string> = new Set()

describe('getReservedProgress', () => {
  const lamp = buildListItem({
    id: 'lamp',
    name: 'Lamp',
    quantityDesired: 4,
    quantityReservedTotal: 1,
  })
  const teaSet = buildListItem({
    id: 'tea-set',
    name: 'Tea set',
    quantityDesired: 1,
    quantityReservedTotal: 0,
  })

  it('moves the bar for a gift given in part, without counting it as reserved', () => {
    expect(
      getReservedProgress({ items: [lamp, teaSet], reservedByMeIds: NONE, releasedId: null }),
    ).toEqual({ reserved: 0, share: 0.25, total: 2 })
  })

  it('counts my gift before the list is refreshed', () => {
    expect(
      getReservedProgress({
        items: [lamp, teaSet],
        reservedByMeIds: new Set(['tea-set']),
        releasedId: null,
      }),
    ).toEqual({ reserved: 1, share: 1.25, total: 2 })
  })

  it('releases a cancelled gift before the list is refreshed', () => {
    const reserved = buildListItem({ id: 'tea-set', name: 'Tea set', itemStatus: 'reserved' })
    expect(
      getReservedProgress({ items: [reserved], reservedByMeIds: NONE, releasedId: 'tea-set' }),
    ).toEqual({ reserved: 0, share: 0, total: 1 })
  })
})
