import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { OccasionPicker } from './occasion-picker'
import type { OccasionPickerOption } from './occasion-picker'

const WEDDING_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1'
const BIRTHDAY_ID = 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2'
const RETIREMENT_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'

const OPTIONS: OccasionPickerOption[] = [
  { value: WEDDING_ID, label: 'Wedding', slug: 'wedding' },
  { value: BIRTHDAY_ID, label: 'Birthday', slug: 'birthday' },
  { value: RETIREMENT_ID, label: 'Retirement', slug: 'retirement' },
]

describe('OccasionPicker', () => {
  it('offers one tile per occasion, in its paper, and marks the selected one', () => {
    renderWithIntl(
      <OccasionPicker
        value={BIRTHDAY_ID}
        onValueChange={vi.fn()}
        label="Occasion"
        options={OPTIONS}
      />,
    )

    expect(screen.getByRole('radiogroup', { name: 'Occasion' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Birthday' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Wedding' })).not.toBeChecked()
    const birthdayTile = screen.getByText('Birthday').previousElementSibling
    expect(birthdayTile).toHaveClass('bg-paper-mustard', 'outline-ink')
  })

  it('falls back to the mint paper for an unknown occasion', () => {
    renderWithIntl(
      <OccasionPicker value={null} onValueChange={vi.fn()} label="Occasion" options={OPTIONS} />,
    )

    expect(screen.getByText('Retirement').previousElementSibling).toHaveClass('bg-paper-mint')
  })

  it('reports the tile picked', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    renderWithIntl(
      <OccasionPicker
        value={WEDDING_ID}
        onValueChange={onValueChange}
        label="Occasion"
        options={OPTIONS}
      />,
    )

    await user.click(screen.getByRole('radio', { name: 'Retirement' }))

    expect(onValueChange).toHaveBeenCalledWith(RETIREMENT_ID)
  })
})
