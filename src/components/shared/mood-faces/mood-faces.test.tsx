import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { MoodFaces, MoodFaceSizes } from './mood-faces'

describe('MoodFaces', () => {
  it('offers three named faces under the question', () => {
    renderWithIntl(
      <MoodFaces
        label="Was reserving easy?"
        size={MoodFaceSizes.SMALL}
        selectedMood={null}
        isDisabled={false}
        onSelect={vi.fn()}
      />,
    )

    const group = screen.getByRole('group', { name: 'Was reserving easy?' })
    expect(
      Array.from(group.querySelectorAll('button')).map((button) => button.textContent),
    ).toEqual(['Sad face', 'Neutral face', 'Happy face'])
  })

  it('sends the mood the user taps', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    renderWithIntl(
      <MoodFaces
        label="How was it?"
        size={MoodFaceSizes.MEDIUM}
        selectedMood={null}
        isDisabled={false}
        onSelect={onSelect}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Happy face' }))

    expect(onSelect).toHaveBeenCalledWith('happy')
  })

  it('marks the picked face and locks the others once answered', () => {
    renderWithIntl(
      <MoodFaces
        label="How was it?"
        size={MoodFaceSizes.MEDIUM}
        selectedMood="sad"
        isDisabled
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Sad face' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Happy face' })).toBeDisabled()
  })
})
