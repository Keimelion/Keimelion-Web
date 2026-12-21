import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { ChipLink } from './chip-link'

describe('ChipLink', () => {
  it('marks the current page and leaves the others plain', () => {
    renderWithIntl(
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
