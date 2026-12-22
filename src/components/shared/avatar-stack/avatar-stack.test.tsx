import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockImageLoading } from '@/test/image-mock'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { renderWithIntl } from '@/test/test-utils'
import { AvatarStack, AvatarStackSizes } from './avatar-stack'

const PEOPLE = [
  { id: 'lea', name: 'léa', paper: OccasionPapers.ROSE, photoUrl: null },
  { id: 'axel', name: 'Axel', paper: OccasionPapers.MINT, photoUrl: null },
  { id: 'karim', name: 'Karim', paper: OccasionPapers.MUSTARD, photoUrl: null },
  { id: 'ines', name: 'Inès', paper: OccasionPapers.SKY, photoUrl: null },
]

describe('AvatarStack', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the photo of a person in place of the initial, and keeps the name', async () => {
    mockImageLoading({ isLoaded: true })
    const photoUrl = 'https://cdn.example.com/lea.webp'
    renderWithIntl(
      <AvatarStack
        people={[{ id: 'lea', name: 'Léa', paper: OccasionPapers.ROSE, photoUrl }]}
        maxVisible={1}
        label="List team"
      />,
    )

    expect(await screen.findByRole('presentation')).toHaveAttribute('src', photoUrl)
    expect(screen.queryByText('L')).not.toBeInTheDocument()
    expect(screen.getByText('Léa')).toBeInTheDocument()
  })

  it('falls back to the initial when the photo cannot be loaded', () => {
    mockImageLoading({ isLoaded: false })
    const photoUrl = 'https://cdn.example.com/missing.webp'
    renderWithIntl(
      <AvatarStack
        people={[{ id: 'lea', name: 'Léa', paper: OccasionPapers.ROSE, photoUrl }]}
        maxVisible={1}
        label="List team"
      />,
    )

    expect(screen.queryByRole('presentation')).not.toBeInTheDocument()
    expect(screen.getByText('L')).toBeInTheDocument()
  })

  it('lists every visible person by name with a capital initial', () => {
    renderWithIntl(<AvatarStack people={PEOPLE.slice(0, 2)} maxVisible={3} label="List team" />)

    const list = screen.getByRole('list', { name: 'List team' })
    expect(list.children).toHaveLength(2)
    expect(screen.getByText('léa')).toBeInTheDocument()
    expect(screen.getByText('L')).toBeInTheDocument()
  })

  it('folds the people beyond the limit into a counter', () => {
    renderWithIntl(<AvatarStack people={PEOPLE} maxVisible={2} label="List team" />)

    expect(screen.getByText('+2')).toBeInTheDocument()
    expect(screen.getByText('and 2 other people')).toBeInTheDocument()
  })

  it('shrinks every avatar, the counter included', () => {
    renderWithIntl(
      <AvatarStack people={PEOPLE} maxVisible={2} label="List team" size={AvatarStackSizes.SM} />,
    )

    const avatars = [...screen.getByRole('list', { name: 'List team' }).children].map(
      (person) => person.firstElementChild,
    )
    expect(avatars).toHaveLength(3)
    avatars.forEach((avatar) => {
      expect(avatar).toHaveClass('size-7')
    })
  })
})
