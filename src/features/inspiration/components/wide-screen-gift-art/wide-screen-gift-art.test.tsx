import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { WideScreenGiftArt } from './wide-screen-gift-art'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('WideScreenGiftArt', () => {
  it('draws the gift on a wide screen', async () => {
    mockDesktopViewport(true)
    const { container } = renderWithIntl(<WideScreenGiftArt stagePaper="mint" />)

    await vi.waitFor(() => {
      expect(container.querySelector('svg')).toBeInTheDocument()
    })
  })

  it('leaves the gift out on a smaller screen', async () => {
    mockDesktopViewport(false)
    const { container } = renderWithIntl(<WideScreenGiftArt stagePaper="mint" />)
    await vi.dynamicImportSettled()

    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })
})
