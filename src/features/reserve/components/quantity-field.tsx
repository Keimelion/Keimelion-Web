'use client'

import { useId } from 'react'
import { Stepper } from '@/components/shared/stepper'
import { useTranslate } from '@/lib/i18n/use-translate'

const MIN_QUANTITY = 1

interface QuantityFieldProps {
  wanted: number
  remaining: number
  value: number
  isDisabled: boolean
  onValueChange: (value: number) => void
}

export function QuantityField({
  wanted,
  remaining,
  value,
  isDisabled,
  onValueChange,
}: QuantityFieldProps): React.JSX.Element {
  const t = useTranslate()
  const hintId = useId()
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold">{t('reserve.quantity.label')}</p>
      <Stepper
        value={value}
        min={MIN_QUANTITY}
        max={remaining}
        label={t('reserve.quantity.label')}
        onValueChange={onValueChange}
        disabled={isDisabled}
        aria-describedby={hintId}
      />
      <p id={hintId} className="text-small text-muted-foreground">
        {t('reserve.quantity.hint', { remaining, taken: wanted - remaining })}
      </p>
    </div>
  )
}
