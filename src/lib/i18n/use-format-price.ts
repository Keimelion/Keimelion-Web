'use client'

import { useCallback } from 'react'
import { useIntl } from 'react-intl'

export type FormatPriceFn = (amount: number, currency: string) => string

export function useFormatPrice(): FormatPriceFn {
  const intl = useIntl()
  return useCallback<FormatPriceFn>(
    (amount, currency) =>
      intl.formatNumber(amount, {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol',
        trailingZeroDisplay: 'stripIfInteger',
      }),
    [intl],
  )
}
