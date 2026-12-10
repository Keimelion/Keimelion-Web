'use client'

import { MAX_QUANTITY_DESIRED } from '@keimelion/sdk/schemas'
import { useId, useState } from 'react'
import { PlusIcon } from '@/components/icons'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { Stepper } from '@/components/shared/stepper'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group'
import {
  DEFAULT_QUANTITY_DESIRED,
  MIN_QUANTITY_DESIRED,
  resolvePreselectedListId,
} from '@/features/browse/browse'
import type { AddToListTarget } from '@/features/browse/hooks/use-add-to-list'
import { useLastUsedListId } from '@/features/lists/hooks/use-last-used-list-id'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import type { MyList } from '@/features/lists/my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { PickerError } from './picker-error'

interface ListChoiceProps {
  lists: readonly MyList[]
  alreadyInListIds: ReadonlySet<string>
  userId: string
  preferredListId: string | null
  isAdding: boolean
  errorMessage: string | null
  onNewList: () => void
  onAdd: (list: AddToListTarget, quantityDesired: number) => void
}

export function ListChoice({
  lists,
  alreadyInListIds,
  userId,
  preferredListId,
  isAdding,
  errorMessage,
  onNewList,
  onAdd,
}: ListChoiceProps): React.JSX.Element {
  const t = useTranslate()
  const labelId = useId()
  const lastUsedListId = useLastUsedListId(userId)
  const [chosenListId, setChosenListId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(DEFAULT_QUANTITY_DESIRED)
  const addableLists = lists.filter(({ id }) => !alreadyInListIds.has(id))
  const defaultListId = addableLists.some(({ id }) => id === preferredListId)
    ? preferredListId
    : resolvePreselectedListId(addableLists, lastUsedListId)
  const selectedList =
    lists.find(({ id }) => id === chosenListId) ??
    lists.find(({ id }) => id === (defaultListId ?? lastUsedListId)) ??
    lists[0] ??
    null
  const isAddingMore = selectedList !== null && alreadyInListIds.has(selectedList.id)
  const resolveAddLabel = (): string => {
    if (selectedList === null) return t('browse.details.add')
    if (isAddingMore) {
      return t('browse.picker.add_more_to', { count: quantity, title: selectedList.title })
    }
    return t('browse.picker.add_to', { title: selectedList.title })
  }
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <p id={labelId} className="sr-only">
        {t('browse.picker.choose_list')}
      </p>
      <RadioGroup
        aria-labelledby={labelId}
        value={selectedList?.id ?? ''}
        onValueChange={setChosenListId}
        disabled={isAdding}
        className="gap-2"
      >
        {lists.map((list) => (
          <ListOption
            key={list.id}
            list={list}
            isLastUsed={list.id === lastUsedListId}
            isShared={list.owner?.id !== userId}
            isAlreadyIn={alreadyInListIds.has(list.id)}
          />
        ))}
      </RadioGroup>
      {addableLists.length === 0 ? (
        <p className="text-small text-muted-foreground">{t('browse.picker.in_every_list')}</p>
      ) : null}
      <button
        type="button"
        onClick={onNewList}
        disabled={isAdding}
        className="flex min-h-11 items-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-rule-strong p-3 text-[15px] font-bold text-brand transition-press outline-none hover:bg-raised focus-ring disabled:opacity-50"
      >
        <PlusIcon className="size-5" />
        {t('common.nav.new_list')}
      </button>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden="true" className="text-[15px] font-bold">
          {t('browse.picker.quantity')}
        </span>
        <Stepper
          value={quantity}
          min={MIN_QUANTITY_DESIRED}
          max={MAX_QUANTITY_DESIRED}
          label={t('browse.picker.quantity')}
          onValueChange={setQuantity}
          disabled={isAdding}
        />
      </div>
      <PickerError message={errorMessage} />
      <Button
        className="w-full"
        isLoading={isAdding}
        disabled={selectedList === null}
        onClick={() => {
          if (selectedList !== null) onAdd(selectedList, quantity)
        }}
      >
        {resolveAddLabel()}
      </Button>
    </div>
  )
}

interface ListOptionProps {
  list: MyList
  isLastUsed: boolean
  isShared: boolean
  isAlreadyIn: boolean
}

function ListOption({
  list,
  isLastUsed,
  isShared,
  isAlreadyIn,
}: ListOptionProps): React.JSX.Element {
  const t = useTranslate()
  const occasionTypesQuery = useOccasionTypes()
  const occasionSlug =
    occasionTypesQuery.data?.find(({ id }) => id === list.occasionTypeId)?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const details = [
    isAlreadyIn ? t('browse.picker.already_in') : null,
    isLastUsed ? t('browse.picker.last_used') : null,
    isShared ? t('browse.picker.shared') : null,
  ].filter((detail) => detail !== null)
  return (
    <RadioGroupCard value={list.id} className="flex-row items-center gap-3 rounded-[18px]">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-xl text-ink',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-6" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-bold">{list.title}</span>
        {details.length === 0 ? null : (
          <span className="text-xs">{details.join(t('common.separator'))}</span>
        )}
      </span>
    </RadioGroupCard>
  )
}
