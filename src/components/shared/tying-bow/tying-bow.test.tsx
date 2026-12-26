import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { TyingBow } from './tying-bow'
import { UntyingBowGlyph } from './untying-bow-glyph'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const ANIMATION_TIMEOUT_MS = 3000

beforeEach(() => {
  reducedMotionPreference.isReduced = false
})

describe('TyingBow', () => {
  it('ties the bow once and fires onDone', async () => {
    const onDone = vi.fn()
    render(<TyingBow onDone={onDone} />)

    await waitFor(
      () => {
        expect(onDone).toHaveBeenCalledTimes(1)
      },
      { timeout: ANIMATION_TIMEOUT_MS },
    )
  })

  it('shows the tied bow at once when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    const onDone = vi.fn()
    const { container } = render(<TyingBow onDone={onDone} />)

    expect(onDone).toHaveBeenCalledTimes(1)
    expect(container.querySelector('svg circle')).not.toBeNull()
  })
})

describe('UntyingBowGlyph', () => {
  it('starts from the tied bow and ends with nothing left of the loops', async () => {
    const { container } = render(
      <svg>
        <UntyingBowGlyph delay={0} />
      </svg>,
    )
    const loops = container.querySelector('path[stroke]')

    expect(loops).toHaveStyle({ opacity: '1' })
    await waitFor(
      () => {
        expect(loops).toHaveStyle({ opacity: '0' })
      },
      { timeout: ANIMATION_TIMEOUT_MS },
    )
  })
})
