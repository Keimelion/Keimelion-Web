import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { FormDialog } from './form-dialog'

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderFormDialog(aside: React.ReactNode = <p>Preview</p>): ReturnType<typeof vi.fn> {
  const onOpenChange = vi.fn()
  renderWithIntl(
    <FormDialog
      open
      onOpenChange={onOpenChange}
      title="New list"
      action={<button type="button">Create</button>}
      aside={aside}
    >
      <p>Fields</p>
    </FormDialog>,
  )
  return onOpenChange
}

describe('FormDialog', () => {
  it('fills the screen below the desktop breakpoint, with the title and close on top and the action at the bottom', async () => {
    mockDesktopViewport(false)
    const user = userEvent.setup()
    const onOpenChange = renderFormDialog()

    const dialog = screen.getByRole('dialog', { name: 'New list' })
    expect(dialog).toHaveClass('inset-0')
    const buttons = within(dialog).getAllByRole('button')
    expect(buttons[0]).toHaveAccessibleName('Close')
    expect(buttons.at(-1)).toHaveAccessibleName('Create')
    expect(screen.getByText('Preview')).toBeInTheDocument()
    expect(screen.getByText('Fields')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('opens a wide dialog with the aside on the left from the desktop breakpoint', async () => {
    mockDesktopViewport(true)
    const user = userEvent.setup()
    const onOpenChange = renderFormDialog()

    const dialog = screen.getByRole('dialog', { name: 'New list' })
    expect(dialog).toHaveClass('max-w-[900px]')
    expect(screen.queryByRole('button', { name: 'Create' })).not.toBeInTheDocument()
    expect(screen.getByText('Preview')).toBeInTheDocument()
    await user.keyboard('{Escape}')

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('narrows the desktop dialog when there is no aside', () => {
    mockDesktopViewport(true)
    renderFormDialog(null)

    expect(screen.getByRole('dialog', { name: 'New list' })).toHaveClass('max-w-xl')
  })
})
