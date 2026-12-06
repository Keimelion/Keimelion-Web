import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { ConfirmDialog, ConfirmTones } from './confirm-dialog'

interface RenderOptions {
  isPending: boolean
  cancelLabel?: string
}

function renderConfirm({ isPending, cancelLabel }: RenderOptions): {
  onOpenChange: ReturnType<typeof vi.fn>
  onConfirm: ReturnType<typeof vi.fn>
} {
  const onOpenChange = vi.fn()
  const onConfirm = vi.fn()
  renderWithIntl(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      title="Delete the list?"
      description="This can't be undone."
      confirmLabel="Delete"
      cancelLabel={cancelLabel ?? null}
      tone={ConfirmTones.DANGER}
      isPending={isPending}
      onConfirm={onConfirm}
    />,
  )
  return { onOpenChange, onConfirm }
}

describe('ConfirmDialog', () => {
  it('asks for confirmation in an alert dialog', () => {
    renderConfirm({ isPending: false })

    expect(
      screen.getByRole('alertdialog', { name: 'Delete the list?' }),
    ).toHaveAccessibleDescription("This can't be undone.")
  })

  it('confirms without closing so the caller can wait for the request', async () => {
    const user = userEvent.setup()
    const { onConfirm, onOpenChange } = renderConfirm({ isPending: false })

    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('closes on cancel', async () => {
    const user = userEvent.setup()
    const { onOpenChange } = renderConfirm({ isPending: false })

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('names the cancel answer after the caller when it has its own words', async () => {
    const user = userEvent.setup()
    const { onOpenChange } = renderConfirm({ isPending: false, cancelLabel: 'Keep my list' })

    await user.click(screen.getByRole('button', { name: 'Keep my list' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('shows the pending state and cannot be dismissed while pending', async () => {
    const user = userEvent.setup()
    const { onOpenChange, onConfirm } = renderConfirm({ isPending: true })

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onOpenChange).not.toHaveBeenCalled()
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('gives focus back to the control that opened it once closed', async () => {
    const user = userEvent.setup()
    renderWithIntl(<ConfirmOpener />)

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus()
  })
})

function ConfirmOpener(): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(true)
        }}
      >
        Delete
      </button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete the list?"
        description="This can't be undone."
        confirmLabel="Yes, delete it"
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={false}
        onConfirm={vi.fn()}
      />
    </>
  )
}
