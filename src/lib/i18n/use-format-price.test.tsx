import { renderHook } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { describe, expect, it } from 'vitest'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import type { FormatPriceFn } from '@/lib/i18n/use-format-price'

const NARROW_NO_BREAK_SPACE = ' '
const NO_BREAK_SPACE = ' '

function renderFormatPrice(locale: string): FormatPriceFn {
  const { result } = renderHook(() => useFormatPrice(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <IntlProvider locale={locale} messages={{}}>
        {children}
      </IntlProvider>
    ),
  })
  return result.current
}

function withPlainSpaces(price: string): string {
  return price.replaceAll(NARROW_NO_BREAK_SPACE, ' ').replaceAll(NO_BREAK_SPACE, ' ')
}

describe('useFormatPrice', () => {
  it('shows the currency as its symbol only in French, never "$US" or "£GB"', () => {
    const formatPrice = renderFormatPrice('fr')

    expect(withPlainSpaces(formatPrice(29.99, 'USD'))).toBe('29,99 $')
    expect(withPlainSpaces(formatPrice(120, 'GBP'))).toBe('120 £')
    expect(withPlainSpaces(formatPrice(24.5, 'EUR'))).toBe('24,50 €')
  })

  it('shows the currency as its symbol only in English, never "US$"', () => {
    const formatPrice = renderFormatPrice('en')

    expect(formatPrice(29.99, 'USD')).toBe('$29.99')
    expect(formatPrice(120, 'GBP')).toBe('£120')
  })
})
