import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { InlineEdit } from './inline-edit'

const LABEL = 'Edit the name of the list'
const MAX_LENGTH = 20

interface TitleProps {
  isMultiline: boolean
  onSave: (value: string) => void
}

function Title({ isMultiline, onSave }: TitleProps): React.JSX.Element {
  const [value, setValue] = useState('Wedding')
  return (
    <h1>
      <InlineEdit
        value={value}
        label={LABEL}
        placeholder="Name"
        isMultiline={isMultiline}
        validate={(nextValue) =>
          nextValue === '' || nextValue.length > MAX_LENGTH ? 'Too long or empty' : null
        }
        onSave={(nextValue) => {
          setValue(nextValue)
          onSave(nextValue)
        }}
      />
    </h1>
  )
}

describe('InlineEdit', () => {
  it('names the heading by its value and describes the button with the label', () => {
    renderWithIntl(<Title isMultiline={false} onSave={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Wedding' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Wedding' })).toHaveAccessibleDescription(LABEL)
  })

  it('saves the trimmed value on Enter and gives the focus back', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    renderWithIntl(<Title isMultiline={false} onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    const field = screen.getByRole('textbox', { name: LABEL })
    expect(field).toHaveFocus()
    await user.clear(field)
    await user.type(field, '  Party 🎉 {Enter}')

    expect(onSave).toHaveBeenCalledWith('Party 🎉')
    expect(screen.getByRole('button', { name: 'Party 🎉' })).toHaveFocus()
  })

  it('gives up on Escape and does not save an unchanged value on blur', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    renderWithIntl(<Title isMultiline={false} onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    await user.type(screen.getByRole('textbox', { name: LABEL }), ' again{Escape}')
    expect(screen.getByRole('button', { name: 'Wedding' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    await user.tab()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('keeps the field open with the error until the value is valid', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    renderWithIntl(<Title isMultiline={false} onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    const field = screen.getByRole('textbox', { name: LABEL })
    await user.type(field, ' of Léa and Axel{Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent('Too long or empty')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Too long or empty')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('adds a line on Enter in a multiline field and saves on Ctrl+Enter', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    renderWithIntl(<Title isMultiline onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    await user.type(
      screen.getByRole('textbox', { name: LABEL }),
      '{Enter}2027{Control>}{Enter}{/Control}',
    )

    expect(onSave).toHaveBeenCalledWith('Wedding\n2027')
  })
})
