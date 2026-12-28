import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { FilterBar, FilterPill, FilterPillLink, FilterPillRow, FilterSelect } from '.'

describe('FilterBar', () => {
  it('tells which filter is on and reports the one picked', async () => {
    const pick = vi.fn()
    renderWithIntl(
      <FilterBar>
        <FilterPillRow label="Budget" selectionKey="all">
          <FilterPill isSelected colorClassName="bg-surface">
            Any price
          </FilterPill>
          <FilterPill isSelected={false} colorClassName="bg-paper-mint" onClick={pick}>
            Under €20
          </FilterPill>
        </FilterPillRow>
      </FilterBar>,
    )

    expect(screen.getByRole('group', { name: 'Budget' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Any price', pressed: true })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Under €20', pressed: false }))
    expect(pick).toHaveBeenCalledOnce()
  })

  it('names the select by its label and reports the option picked', async () => {
    const pick = vi.fn()
    renderWithIntl(
      <FilterSelect
        label="Sort"
        value="newest"
        options={[
          { value: 'newest', label: 'New arrivals' },
          { value: 'popular', label: 'Popular' },
        ]}
        onValueChange={pick}
      />,
    )

    const select = screen.getByRole('combobox', { name: 'Sort' })
    expect(select).toHaveTextContent('New arrivals')
    await userEvent.click(select)
    await userEvent.click(await screen.findByRole('option', { name: 'Popular' }))
    expect(pick).toHaveBeenCalledExactlyOnceWith('popular')
  })

  it('marks the current page when the filters are links', () => {
    renderWithIntl(
      <FilterPillRow label="Occasions" selectionKey="birth" isNavigation>
        <FilterPillLink href="/inspiration" isCurrent={false} colorClassName="bg-surface">
          All
        </FilterPillLink>
        <FilterPillLink href="/inspiration/occasion/birth" isCurrent colorClassName="bg-paper-rose">
          New baby
        </FilterPillLink>
      </FilterPillRow>,
    )

    expect(screen.getByRole('navigation', { name: 'Occasions' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New baby' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'All' })).not.toHaveAttribute('aria-current')
  })
})
