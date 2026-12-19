import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox } from './checkbox'

describe('Checkbox', () => {
  it('is a labelled checkbox that toggles', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Checkbox id="editor-joins" />
        <label htmlFor="editor-joins">An editor joins my list</label>
      </>,
    )
    const checkbox = screen.getByRole('checkbox', { name: 'An editor joins my list' })

    expect(checkbox).not.toBeChecked()
    await user.click(screen.getByText('An editor joins my list'))
    expect(checkbox).toBeChecked()
  })
})
