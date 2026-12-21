import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import GlobalError from './global-error'

describe('GlobalError', () => {
  it('renders without the app router, which is gone when the root layout fails', () => {
    const html = renderToString(<GlobalError error={new Error('Root failure')} retry={vi.fn()} />)

    expect(html).toContain('Try again')
  })
})
