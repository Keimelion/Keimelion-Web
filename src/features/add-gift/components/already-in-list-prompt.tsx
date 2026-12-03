'use client'

import { MAX_QUANTITY_DESIRED } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { Stepper } from '@/components/shared/stepper'
import { Button } from '@/components/ui/button'
import { MIN_QUANTITY_DESIRED } from '@/features/add-gift/add-gift.input-schemas'
import type { AlreadyInListMatch } from '@/features/add-gift/add-gift'
import { useUpdateGiftQuantity } from '@/features/add-gift/hooks/use-update-gift-quantity'
import { useTranslate } from '@/lib/i18n/use-translate'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

interface AlreadyInListPromptProps {
  match: AlreadyInListMatch
  listSlug: string
  onDone: () => void
}

export function AlreadyInListPrompt({
  match,
  listSlug,
  onDone,
}: AlreadyInListPromptProps): React.JSX.Element {
  const t = useTranslate()
  const updateQuantity = useUpdateGiftQuantity(listSlug)
  const { existing } = match
  const [quantity, setQuantity] = useState(() =>
    Math.min(MAX_QUANTITY_DESIRED, existing.quantityDesired + match.requestedQuantity),
  )
  const saveQuantity = (): void => {
    updateQuantity.mutate(
      { listItemId: existing.listItemId, quantityDesired: quantity },
      {
        onSuccess: () => {
          notifySuccess({ title: translate('add_gift.already.updated', { count: quantity }) })
          onDone()
        },
      },
    )
  }
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-body text-muted-foreground">
        {t('add_gift.already.description', { name: match.name, count: existing.quantityDesired })}
      </p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px] font-bold" aria-hidden="true">
          {t('add_gift.already.quantity_label')}
        </span>
        <Stepper
          value={quantity}
          min={MIN_QUANTITY_DESIRED}
          max={MAX_QUANTITY_DESIRED}
          label={t('add_gift.already.quantity_label')}
          onValueChange={setQuantity}
          disabled={updateQuantity.isPending}
        />
      </div>
      {updateQuantity.isError ? (
        <p role="alert" className="text-small font-medium text-danger">
          {t('add_gift.already.update_error')}
        </p>
      ) : null}
      <div className="mt-1 flex flex-col gap-2.5 lg:flex-row-reverse">
        <Button isLoading={updateQuantity.isPending} onClick={saveQuantity}>
          {t('add_gift.already.update')}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          {t('add_gift.already.keep')}
        </Button>
      </div>
    </div>
  )
}
