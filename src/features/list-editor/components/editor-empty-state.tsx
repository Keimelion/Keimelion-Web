'use client'

import { useId, useState } from 'react'
import { AppLink } from '@/components/shared/app-link'
import { CheckIcon, ChevronRightIcon, EditIcon, LinkIcon, PlusIcon } from '@/components/icons'
import { ChipGroup, ChipGroupLayouts } from '@/components/shared/chip-group'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AddGiftIntents, DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { useClipboardLink } from '@/features/add-gift/hooks/use-clipboard-link'
import { listTopLevelCategories, NO_BROWSE_FILTERS } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { CatalogItemMeta } from '@/features/browse/components/catalog-item-meta'
import { CatalogThumb } from '@/features/browse/components/catalog-thumb'
import { InMyListTag } from '@/features/browse/components/in-my-list-tag'
import { useAddToList } from '@/features/browse/hooks/use-add-to-list'
import { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { EditorList } from '@/features/list-editor/list-editor'
import { AppPaths } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError } from '@/lib/notify'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionPapers,
} from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const ALL_IDEAS = ''
const IDEA_COUNT = 4
const QUICK_FILTER_COUNT = 4
const SKELETON_KEYS = ['first', 'second', 'third', 'fourth'] as const

interface EditorEmptyStateProps {
  list: EditorList
  occasionSlug: string | null
  currentUserId: string
  onAddGift: (intent: AddGiftIntent) => void
}

export function EditorEmptyState({
  list,
  occasionSlug,
  currentUserId,
  onAddGift,
}: EditorEmptyStateProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const [categorySlug, setCategorySlug] = useState<string | null>(null)
  const clipboard = useClipboardLink()
  const pasteCopiedLink = async (): Promise<void> => {
    const sourceUrl = clipboard.isSupported ? await clipboard.check() : null
    onAddGift(
      sourceUrl === null ? DEFAULT_ADD_GIFT_INTENT : { type: AddGiftIntents.LINK, sourceUrl },
    )
  }
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-4 rounded-card bg-raised p-4 lg:gap-[18px] lg:rounded-[26px] lg:px-7 lg:py-[26px]"
    >
      <div className="flex min-w-0 items-center gap-3 lg:gap-5">
        <FirstGiftIllustration occasionSlug={occasionSlug} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-hand text-2xl leading-[22px] font-semibold text-hand">
            {t('lists.editor.empty_kicker')}
          </p>
          <h2 id={titleId} className="text-2xl leading-7 lg:text-[28px] lg:leading-8">
            {t('lists.editor.empty_title')}
          </h2>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            {t('lists.editor.empty_description', { occasion: toMessageOccasion(occasionSlug) })}
          </p>
        </div>
      </div>
      <QuickFilters categorySlug={categorySlug} onCategorySlugChange={setCategorySlug} />
      <Ideas list={list} categorySlug={categorySlug} currentUserId={currentUserId} />
      <div className="flex flex-col gap-2.5 border-t border-rule pt-4 xl:flex-row xl:items-center">
        <AppLink
          href={AppPaths.BROWSE}
          className="touch-target inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-bold text-brand outline-none hover:underline focus-ring xl:mr-auto"
        >
          {t('lists.editor.empty_ideas')}
          <ChevronRightIcon className="size-4" />
        </AppLink>
        <p className="text-sm text-muted-foreground">{t('lists.editor.empty_other')}</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onAddGift(DEFAULT_ADD_GIFT_INTENT)
          }}
        >
          <EditIcon />
          {t('lists.editor.empty_by_hand')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            void pasteCopiedLink()
          }}
        >
          <LinkIcon />
          {t('lists.editor.empty_paste_link')}
        </Button>
      </div>
    </section>
  )
}

interface FirstGiftIllustrationProps {
  occasionSlug: string | null
}

function FirstGiftIllustration({ occasionSlug }: FirstGiftIllustrationProps): React.JSX.Element {
  const paper = getOccasionPaper(occasionSlug)
  return (
    <span aria-hidden="true" className="relative hidden h-21 w-24 shrink-0 sm:block">
      <span
        className={cn(
          'absolute top-1 left-0 inline-flex size-14 -rotate-10 items-center justify-center rounded-[14px] text-ink',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-8" />
      </span>
      <span className="absolute right-0 bottom-0 rotate-8">
        <WrappedGift
          paper={paper === OccasionPapers.MUSTARD ? OccasionPapers.LILAC : OccasionPapers.MUSTARD}
          mode={WrappedGiftModes.STATIC}
          onDone={ignoreDone}
          className="size-15 rounded-[14px]"
        />
      </span>
    </span>
  )
}

function ignoreDone(): void {
  return undefined
}

function toMessageOccasion(occasionSlug: string | null): string {
  return occasionSlug === null ? 'other' : occasionSlug.replaceAll('-', '_')
}

interface QuickFiltersProps {
  categorySlug: string | null
  onCategorySlugChange: (categorySlug: string | null) => void
}

function QuickFilters({
  categorySlug,
  onCategorySlugChange,
}: QuickFiltersProps): React.JSX.Element | null {
  const t = useTranslate()
  const categoriesQuery = useCategories()
  if (categoriesQuery.data === undefined) return null
  const choices = listTopLevelCategories(categoriesQuery.data).slice(0, QUICK_FILTER_COUNT)
  return (
    <ChipGroup
      selectionMode="single"
      layout={ChipGroupLayouts.SCROLL_BELOW_DESKTOP}
      label={t('lists.editor.empty_filters')}
      options={[{ slug: ALL_IDEAS, name: t('lists.editor.empty_filter_all') }, ...choices].map(
        ({ slug, name }) => ({
          value: slug,
          label: name,
          count: null,
          icon: null,
          swatchClassName: null,
        }),
      )}
      value={categorySlug ?? ALL_IDEAS}
      onValueChange={(value) => {
        onCategorySlugChange(value === ALL_IDEAS ? null : value)
      }}
    />
  )
}

interface IdeasProps {
  list: EditorList
  categorySlug: string | null
  currentUserId: string
}

function Ideas({ list, categorySlug, currentUserId }: IdeasProps): React.JSX.Element | null {
  const t = useTranslate()
  const catalogQuery = useCatalogItems({ ...NO_BROWSE_FILTERS, categorySlug })
  const addToList = useAddToList(currentUserId)
  const { listIdsByItemId } = useMyListsLibrary()
  if (catalogQuery.isPending) {
    return (
      <ul aria-busy="true" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {SKELETON_KEYS.map((key) => (
          <li key={key}>
            <Skeleton className="h-50 w-full rounded-card lg:h-60" />
          </li>
        ))}
      </ul>
    )
  }
  if (catalogQuery.isError) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {t('lists.editor.empty_ideas_error')}
        <Button
          variant="ghost"
          size="sm"
          isLoading={catalogQuery.isFetching}
          onClick={() => void catalogQuery.refetch()}
        >
          {t('lists.editor.empty_ideas_retry')}
        </Button>
      </p>
    )
  }
  const ideas = catalogQuery.data.pages.flatMap((page) => page.items).slice(0, IDEA_COUNT)
  if (ideas.length === 0) return null
  const addIdea = async (item: CatalogItem): Promise<void> => {
    try {
      await addToList.mutateAsync({
        list: { id: list.id, title: list.title },
        item: { itemId: item.id },
        product: item,
        quantityDesired: 1,
        isAddingMore: false,
      })
    } catch {
      notifyError({ title: translate('lists.editor.empty_add_failed', { name: item.name }) })
    }
  }
  return (
    <ul
      aria-label={t('lists.editor.empty_ideas_label')}
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {ideas.map((item) => (
        <Idea
          key={item.id}
          item={item}
          isInMyLists={listIdsByItemId.has(item.id)}
          isAddDisabled={addToList.isPending}
          onAdd={() => void addIdea(item)}
        />
      ))}
    </ul>
  )
}

interface IdeaProps {
  item: CatalogItem
  isInMyLists: boolean
  isAddDisabled: boolean
  onAdd: () => void
}

function Idea({ item, isInMyLists, isAddDisabled, onAdd }: IdeaProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-card bg-raised px-2 pt-2 pb-3.5 shadow-card dark:bg-surface">
      <CatalogThumb item={item} size={ThumbSizes.IDEA} />
      {isInMyLists ? <InMyListTag className="absolute top-4 left-4" /> : null}
      <div className="flex min-w-0 flex-1 items-center gap-2 px-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 self-start">
          <p className="line-clamp-2 text-sm leading-[18px] wrap-anywhere font-bold">{item.name}</p>
          <CatalogItemMeta item={item} isPriceOnlyOnMobile />
        </div>
        <button
          type="button"
          disabled={isAddDisabled}
          onClick={onAdd}
          className="touch-target inline-flex size-[38px] shrink-0 cursor-pointer items-center justify-center rounded-pill bg-brand text-on-brand transition-press outline-none hover:bg-brand-deep focus-ring active:scale-95 disabled:opacity-60 dark:hover:bg-brand dark:hover:brightness-110"
        >
          {isInMyLists ? (
            <CheckIcon className="size-[18px]" />
          ) : (
            <PlusIcon className="size-[18px]" />
          )}
          <span className="sr-only">{t('browse.card.add', { name: item.name })}</span>
        </button>
      </div>
    </li>
  )
}
