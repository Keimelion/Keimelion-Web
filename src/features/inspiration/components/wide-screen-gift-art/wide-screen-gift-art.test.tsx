import { afterEach, describe, expect, it, vi } from 'vitest'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import { renderWithIntl } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { WideScreenGiftArt } from './wide-screen-gift-art'

const LAZY_LOADING = { timeout: 4000 }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('WideScreenGiftArt', () => {
  it('draws the gift on a wide screen', async () => {
    mockDesktopViewport(true)
    const { container } = renderWithIntl(
      <WideScreenGiftArt occasionSlug={null} stagePaper="mint" />,
    )

    await vi.waitFor(() => {
      expect(container.querySelector('svg')).toBeInTheDocument()
    }, LAZY_LOADING)
  })

  it('fills the gift with objects of the occasion', async () => {
    mockDesktopViewport(true)
    const { container } = renderWithIntl(
      <WideScreenGiftArt occasionSlug={OccasionSlugs.OTHER} stagePaper="mint" />,
    )

    await vi.waitFor(() => {
      expect(
        container.querySelector('[data-gift-object="backpack"], [data-gift-object="globe"]'),
      ).toBeInTheDocument()
    }, LAZY_LOADING)
  })

  it('leaves the gift out on a smaller screen', async () => {
    mockDesktopViewport(false)
    const { container } = renderWithIntl(
      <WideScreenGiftArt occasionSlug={null} stagePaper="mint" />,
    )
    await vi.dynamicImportSettled()

    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })
})
