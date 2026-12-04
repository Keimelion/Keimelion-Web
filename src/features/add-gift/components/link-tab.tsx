'use client'

import { ProductUrlField } from '@/features/add-gift/components/product-url-field'
import { GiftForm } from '@/features/add-gift/components/gift-form'
import { LinkReading } from '@/features/add-gift/components/link-reading'
import { AddGiftSteps, GiftFormModes } from '@/features/add-gift/add-gift'
import type { AddGiftStep } from '@/features/add-gift/add-gift'
import type { AddGiftFlow } from '@/features/add-gift/hooks/use-add-gift-flow'
import type { GiftFormTarget } from '@/features/add-gift/hooks/use-gift-form'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface LinkTabProps {
  flow: AddGiftFlow
  target: GiftFormTarget
  onCancel: () => void
}

export function LinkTab({ flow, target, onCancel }: LinkTabProps): React.JSX.Element {
  const t = useTranslate()
  const { step } = flow
  const sourceUrl = getStepSourceUrl(step)
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ProductUrlField
        key={sourceUrl}
        defaultUrl={sourceUrl}
        submitLabel={t('add_gift.link.submit')}
        isBusy={step.type === AddGiftSteps.READING}
        className={cn(step.type === AddGiftSteps.PREVIEW && 'hidden lg:flex')}
        onSubmitUrl={flow.readLink}
      />
      <LinkTabContent flow={flow} target={target} onCancel={onCancel} />
    </div>
  )
}

function getStepSourceUrl(step: AddGiftStep): string {
  if (step.type === AddGiftSteps.READING) return step.sourceUrl
  if (step.type === AddGiftSteps.PREVIEW) return step.draft.sourceUrl ?? ''
  return ''
}

function LinkTabContent({ flow, target, onCancel }: LinkTabProps): React.JSX.Element {
  const t = useTranslate()
  const { step } = flow
  if (step.type === AddGiftSteps.READING) return <LinkReading />
  if (step.type !== AddGiftSteps.PREVIEW) {
    return <p className="text-small text-muted-foreground">{t('add_gift.link.hint')}</p>
  }
  const draftSourceUrl = step.draft.sourceUrl ?? null
  return (
    <GiftForm
      key={draftSourceUrl}
      mode={{ type: GiftFormModes.LINK, draft: step.draft }}

      target={target}
      onCancel={onCancel}
      onFillByHand={() => {
        flow.fillByHand(draftSourceUrl)
      }}
    />
  )
}
