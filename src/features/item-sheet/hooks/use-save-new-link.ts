'use client'

import { useUpdateListItem } from '@/features/item-sheet/hooks/use-update-list-item'
import type { PublicListItem } from '@/features/public-list/public-list'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export function useSaveNewLink(
  listItem: PublicListItem,
  listId: string,
  onSaved: () => void,
): (url: string) => void {
  const updateListItem = useUpdateListItem(listId, notifyLinkSaved)
  return (url) => {
    onSaved()
    updateListItem.mutate({ listItem, changes: { customUrl: url } })
  }
}

function notifyLinkSaved(listItem: PublicListItem): void {
  notifySuccess({ title: translate('item_sheet.fix.link_saved', { name: listItem.name }) })
}
