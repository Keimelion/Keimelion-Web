import { render, screen, waitFor } from '@testing-library/react'
import { AnimatePresence, motion } from 'motion/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { GIFT_PATTERN_LIST, GiftPatterns } from '@/lib/occasions/gift-pattern'
import { WrappedGift, WrappedGiftModes } from './wrapped-gift'
import type { WrappedGiftMode } from './wrapped-gift'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const ANIMATION_TIMEOUT_MS = 3000

function renderGift(mode: WrappedGiftMode, onDone: () => void): ReturnType<typeof render> {
  return render(
    <WrappedGift paper={OccasionPapers.SKY} mode={mode} onDone={onDone}>
      <span>Tea set</span>
    </WrappedGift>,
  )
}

beforeEach(() => {
  reducedMotionPreference.isReduced = false
})

describe('WrappedGift', () => {
  it('wraps the gift in dotted occasion paper, cream ribbons and a bow', () => {
    const { container } = renderGift(WrappedGiftModes.STATIC, vi.fn())

    expect(container.querySelector('pattern rect')).toHaveClass('fill-gift-sky')
    expect(container.querySelectorAll('.fill-gift-ribbon')).toHaveLength(4)
    expect(container.querySelector('svg path')).not.toBeNull()
  })

  it('never fires onDone in the static mode', () => {
    const onDone = vi.fn()
    renderGift(WrappedGiftModes.STATIC, onDone)

    expect(onDone).not.toHaveBeenCalled()
  })

  it.each([WrappedGiftModes.WRAP, WrappedGiftModes.UNWRAP])(
    'plays the %s animation once and fires onDone',
    async (mode) => {
      const onDone = vi.fn()
      renderGift(mode, onDone)

      await waitFor(
        () => {
          expect(onDone).toHaveBeenCalledTimes(1)
        },
        { timeout: ANIMATION_TIMEOUT_MS },
      )
    },
  )

  it('plays a mode change even inside a list that skips its first animations', async () => {
    const onDone = vi.fn()
    const renderInList = (mode: WrappedGiftMode): React.JSX.Element => (
      <AnimatePresence initial={false}>
        <motion.div key="gift">
          <WrappedGift paper={OccasionPapers.SKY} mode={mode} onDone={onDone} />
        </motion.div>
      </AnimatePresence>
    )
    const { rerender } = render(renderInList(WrappedGiftModes.STATIC))

    rerender(renderInList(WrappedGiftModes.UNWRAP))

    await waitFor(
      () => {
        expect(onDone).toHaveBeenCalledTimes(1)
      },
      { timeout: ANIMATION_TIMEOUT_MS },
    )
  })

  it('starts the unwrap from fresh elements, so the end of an interrupted wrap cannot finish it', () => {
    const renderMode = (mode: WrappedGiftMode): React.JSX.Element => (
      <WrappedGift paper={OccasionPapers.SKY} mode={mode} onDone={vi.fn()} />
    )
    const { container, rerender } = render(renderMode(WrappedGiftModes.WRAP))
    const wrapping = container.querySelector('svg')

    rerender(renderMode(WrappedGiftModes.UNWRAP))

    expect(wrapping).not.toBeNull()
    expect(container.querySelector('svg')).not.toBe(wrapping)
  })

  it('jumps to the wrapped end state when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    const onDone = vi.fn()
    const { container } = renderGift(WrappedGiftModes.WRAP, onDone)

    expect(onDone).toHaveBeenCalledTimes(1)
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('jumps to the unwrapped end state when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    const onDone = vi.fn()
    const { container } = renderGift(WrappedGiftModes.UNWRAP, onDone)

    expect(onDone).toHaveBeenCalledTimes(1)
    expect(container.querySelector('svg')).toBeNull()
    expect(screen.getByText('Tea set')).toBeInTheDocument()
  })

  it('keeps the dotted paper by default', () => {
    const { container } = renderGift(WrappedGiftModes.STATIC, vi.fn())

    const pattern = container.querySelector('pattern')
    expect(pattern).toHaveAttribute('width', '16')
    expect(pattern?.querySelectorAll('circle')).toHaveLength(2)
    expect(pattern).not.toHaveAttribute('patternTransform')
  })

  it.each(GIFT_PATTERN_LIST.filter((pattern) => pattern !== GiftPatterns.DOTS))(
    'renders the %s paper in the occasion colour with cream motifs',
    (pattern) => {
      const { container } = render(
        <WrappedGift
          paper={OccasionPapers.MINT}
          pattern={pattern}
          mode={WrappedGiftModes.STATIC}
          onDone={vi.fn()}
        />,
      )

      const paperPattern = container.querySelector('pattern')
      expect(paperPattern?.querySelector('rect')).toHaveClass('fill-gift-mint')
      expect(paperPattern?.querySelector('.fill-gift-ribbon, .text-gift-ribbon')).not.toBeNull()
      expect(paperPattern).toHaveAttribute('patternTransform', expect.stringContaining('scale'))
      expect(container.querySelector('rect[fill]')).toHaveAttribute(
        'fill',
        `url(#${paperPattern?.id ?? ''})`,
      )
    },
  )

  it('gives every gift its own pattern id', () => {
    const { container } = render(
      <>
        <WrappedGift
          paper={OccasionPapers.SKY}
          pattern={GiftPatterns.STARS}
          mode={WrappedGiftModes.STATIC}
          onDone={vi.fn()}
        />
        <WrappedGift
          paper={OccasionPapers.ROSE}
          pattern={GiftPatterns.STARS}
          mode={WrappedGiftModes.STATIC}
          onDone={vi.fn()}
        />
      </>,
    )

    const ids = Array.from(container.querySelectorAll('pattern'), (pattern) => pattern.id)
    expect(new Set(ids).size).toBe(2)
  })
})
