import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageTransition } from './page-transition'

describe('PageTransition', () => {
  it('shows the first page at once, then fades in the pages reached by navigation', () => {
    const { unmount } = render(
      <PageTransition>
        <p>Home</p>
      </PageTransition>,
    )
    expect(screen.getByText('Home').parentElement).not.toHaveStyle({ opacity: '0' })
    unmount()

    render(
      <PageTransition>
        <p>Browse</p>
      </PageTransition>,
    )
    expect(screen.getByText('Browse').parentElement).toHaveStyle({ opacity: '0' })
  })
})
