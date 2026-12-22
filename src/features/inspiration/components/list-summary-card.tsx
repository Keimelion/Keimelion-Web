'use client'

import { useId } from 'react'
import {
  countBudgets,
  HIGH_BUDGET_LIMIT,
  LOW_BUDGET_LIMIT,
} from '@/features/inspiration/list-summary'
import type { PublicListItem } from '@/features/public-list/public-list'
import { countCategories } from '@/features/public-list/public-list-filters'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListSummaryCardProps {
  items: readonly PublicListItem[]
}

export function ListSummaryCard({ items }: ListSummaryCardProps): React.JSX.Element | null {
  const t = useTranslate()
  const categories = countCategories(items).map(({ name, count }) => ({ label: name, count }))
  const budgets = useBudgetRows(items)
  if (categories.length === 0 && budgets.length === 0) return null
  return (
    <section
      aria-label={t('inspiration.summary.title')}
      className="flex min-w-0 flex-col gap-3 rounded-card bg-raised p-5"
    >
      {categories.length === 0 ? null : (
        <SummaryRows title={t('inspiration.summary.title')} rows={categories} />
      )}
      {budgets.length === 0 ? null : (
        <SummaryRows title={t('inspiration.summary.budgets')} rows={budgets} />
      )}
    </section>
  )
}

interface SummaryRow {
  label: string
  count: number
}

function useBudgetRows(items: readonly PublicListItem[]): SummaryRow[] {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const { currency, low, medium, high } = countBudgets(items)
  const lowLimit = formatPrice(LOW_BUDGET_LIMIT, currency)
  const highLimit = formatPrice(HIGH_BUDGET_LIMIT, currency)
  return [
    { label: t('inspiration.summary.under', { price: lowLimit }), count: low },
    { label: t('inspiration.summary.between', { min: lowLimit, max: highLimit }), count: medium },
    { label: t('inspiration.summary.over', { price: highLimit }), count: high },
  ].filter(({ count }) => count > 0)
}

interface SummaryRowsProps {
  title: string
  rows: readonly SummaryRow[]
}

function SummaryRows({ title, rows }: SummaryRowsProps): React.JSX.Element {
  const titleId = useId()
  return (
    <div className="flex min-w-0 flex-col">
      <h2
        id={titleId}
        className="font-mono text-label font-medium tracking-[0.1em] text-muted-foreground uppercase"
      >
        {title}
      </h2>
      <dl aria-labelledby={titleId}>
        {rows.map(({ label, count }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 border-b border-rule py-2.5 text-[15px]"
          >
            <dt className="min-w-0 wrap-anywhere">{label}</dt>
            <dd className="font-mono text-[13px]">{count}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
