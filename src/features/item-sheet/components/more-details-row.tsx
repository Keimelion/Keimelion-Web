'use client'

import { useId, useState } from 'react'
import { useFormState } from 'react-hook-form'
import { ChevronDownIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { LinkField } from '@/features/item-sheet/components/item-sheet/item-sheet-fields'
import type { ItemSheetControl } from '@/features/item-sheet/components/item-sheet/item-sheet-fields'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface MoreDetailsRowProps {
  listItem: PublicListItem
  control: ItemSheetControl
}

export function MoreDetailsRow({ listItem, control }: MoreDetailsRowProps): React.JSX.Element {
  const t = useTranslate()
  const panelId = useId()
  const [isShown, setIsShown] = useState(false)
  const { errors } = useFormState({ control, name: 'customUrl' })
  const linkError = errors.customUrl
  const [shownLinkError, setShownLinkError] = useState(linkError)
  if (linkError !== shownLinkError) {
    setShownLinkError(linkError)
    if (linkError !== undefined) setIsShown(true)
  }
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-field bg-sunken px-3.5 py-2.5">
      <button
        type="button"
        aria-expanded={isShown}
        aria-controls={panelId}
        onClick={() => {
          setIsShown(!isShown)
        }}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <span className="mr-1 text-sm font-bold">{t('item_sheet.details.title')}</span>
          {isShown ? null : <ItemLabels listItem={listItem} />}
        </span>
        <ChevronDownIcon
          className={cn(
            'size-5 shrink-0 transition-transform duration-200',
            isShown && 'rotate-180',
          )}
        />
      </button>
      {isShown ? (
        <div id={panelId} className="flex min-w-0 flex-col gap-3.5 pb-1">
          <CatalogDetails listItem={listItem} />
          <LinkField control={control} />
        </div>
      ) : null}
    </section>
  )
}

interface ItemLabelsProps {
  listItem: PublicListItem
}

function ItemLabels({ listItem }: ItemLabelsProps): React.JSX.Element {
  return (
    <>
      {listItem.item.categories.map((category) => (
        <Tag key={category.id} tone={TagTones.BRAND}>
          {category.name}
        </Tag>
      ))}
      {listItem.item.tags.map((tag) => (
        <Tag key={tag.id} tone={TagTones.NEUTRAL} className="bg-raised">
          {tag.name}
        </Tag>
      ))}
    </>
  )
}

interface CatalogDetailsProps {
  listItem: PublicListItem
}

function CatalogDetails({ listItem }: CatalogDetailsProps): React.JSX.Element | null {
  const t = useTranslate()
  const { categories, tags, description } = listItem.item
  if (categories.length === 0 && tags.length === 0 && description === null) return null
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <dl className="flex min-w-0 flex-col gap-3">
        <CatalogDetail
          label={t('item_sheet.details.category_label')}
          isShown={categories.length > 0}
        >
          {categories.map((category) => (
            <Tag key={category.id} tone={TagTones.BRAND}>
              {category.name}
            </Tag>
          ))}
        </CatalogDetail>
        <CatalogDetail label={t('item_sheet.details.tags_label')} isShown={tags.length > 0}>
          {tags.map((tag) => (
            <Tag key={tag.id} tone={TagTones.NEUTRAL} className="bg-raised">
              {tag.name}
            </Tag>
          ))}
        </CatalogDetail>
        <CatalogDetail
          label={t('item_sheet.details.description_label')}
          isShown={description !== null}
        >
          <span className="text-sm leading-5 wrap-anywhere">{description}</span>
        </CatalogDetail>
      </dl>
      <p className="text-small text-muted-foreground">{t('item_sheet.details.catalog_hint')}</p>
    </div>
  )
}

interface CatalogDetailProps {
  label: string
  isShown: boolean
  children: React.ReactNode
}

function CatalogDetail({ label, isShown, children }: CatalogDetailProps): React.JSX.Element | null {
  if (!isShown) return null
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="text-[13px] font-bold">{label}</dt>
      <dd className="flex min-w-0 flex-wrap gap-1.5">{children}</dd>
    </div>
  )
}
