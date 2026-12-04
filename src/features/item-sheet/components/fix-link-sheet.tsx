'use client'

import { useState } from 'react'
import { LinkIcon, SearchIcon, TrashIcon } from '@/components/icons'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ButtonRow, LinkRow, RowGroup } from '@/components/shared/row-group'
import { ProductUrlField } from '@/features/add-gift/components/product-url-field'
import { useSaveNewLink } from '@/features/item-sheet/hooks/use-save-new-link'
import { ItemChangeKinds } from '@/features/item-sheet/item-changes'
import type { ItemChange } from '@/features/item-sheet/item-changes'
import type { PublicListItem } from '@/features/public-list/public-list'
import { buildBrowseSearchPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DEFAULT_UNDO_DELAY_MS } from '@/lib/notify-with-undo'

const MS_PER_SECOND = 1000
const UNDO_DELAY_SECONDS = DEFAULT_UNDO_DELAY_MS / MS_PER_SECOND

interface FixLinkSheetProps {
  listItem: PublicListItem
  change: ItemChange
  listSlug: string
  onClose: () => void
  onRemove: (listItem: PublicListItem) => void
}

export function FixLinkSheet({
  listItem,
  change,
  listSlug,
  onClose,
  onRemove,
}: FixLinkSheetProps): React.JSX.Element {
  const t = useTranslate()
  const [isPasting, setIsPasting] = useState(false)
  const saveLink = useSaveNewLink(listItem, listSlug, onClose)
  const isBrokenLink = change.kind === ItemChangeKinds.BROKEN_LINK
  return (
    <ResponsiveDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t(
        isBrokenLink ? 'item_sheet.fix.title_broken_link' : 'item_sheet.fix.title_out_of_stock',
      )}
      description={t(
        isBrokenLink
          ? 'item_sheet.fix.description_broken_link'
          : 'item_sheet.fix.description_out_of_stock',
        { name: listItem.name },
      )}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <RowGroup title={null}>
        <LinkRow
          href={buildBrowseSearchPath(listItem.name)}
          icon={SearchIcon}
          label={t('item_sheet.fix.catalog')}
          detail={t('item_sheet.fix.catalog_detail')}
          trailing={null}
          isDanger={false}
        />
        <ButtonRow
          icon={LinkIcon}
          label={t('item_sheet.fix.paste')}
          detail={t('item_sheet.fix.paste_detail')}
          trailing={null}
          isDanger={false}
          onClick={() => {
            setIsPasting(true)
          }}
        />
        <ButtonRow
          icon={TrashIcon}
          label={t('item_sheet.fix.remove')}
          detail={t('item_sheet.fix.remove_detail', { seconds: UNDO_DELAY_SECONDS })}
          trailing={null}
          isDanger
          onClick={() => {
            onRemove(listItem)
          }}
        />
      </RowGroup>
      {isPasting ? (
        <ProductUrlField
          defaultUrl=""
          submitLabel={t('item_sheet.fix.save_link')}
          isBusy={false}
          className=""
          onSubmitUrl={saveLink}
        />
      ) : null}
    </ResponsiveDialog>
  )
}
