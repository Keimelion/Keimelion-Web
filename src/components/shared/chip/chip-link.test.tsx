import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChipLink } from './chip-link'

describe('ChipLink', () => {
  it('marks the current page and leaves the others plain', () => {
    render(
      <>
        <ChipLink href="/legal/privacy" isCurrent>
          Privacy
        </ChipLink>
        <ChipLink href="/legal/cookies" isCurrent={false}>
          Cookies
        </ChipLink>
      </>,
    )

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Cookies' })).not.toHaveAttribute('aria-current')
  })
})
