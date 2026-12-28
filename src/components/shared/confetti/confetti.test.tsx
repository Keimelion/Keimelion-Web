import { act, render, screen } from '@testing-library/react'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { Confetti } from './confetti'

vi.hoisted(() => {
  vi.useFakeTimers()
})

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const FALLING_MS = 1000
const LONGEST_FALL_MS = 4000

afterAll(() => {
  vi.useRealTimers()
})

beforeEach(() => {
  reducedMotionPreference.isReduced = false
})

describe('Confetti', () => {
  it('drops decorative pieces hidden from assistive technologies', () => {
    render(<Confetti onDone={vi.fn()} />)

    const confetti = screen.getByTestId('confetti')
    expect(confetti).toHaveAttribute('aria-hidden', 'true')
    expect(confetti.children.length).toBeGreaterThan(0)
  })

  it('fires onDone once the last piece has fallen', async () => {
    const onDone = vi.fn()
    render(<Confetti onDone={onDone} />)

    await act(() => vi.advanceTimersByTimeAsync(FALLING_MS))
    expect(onDone).not.toHaveBeenCalled()
    await act(() => vi.advanceTimersByTimeAsync(LONGEST_FALL_MS))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('is skipped when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    const onDone = vi.fn()
    render(<Confetti onDone={onDone} />)

    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
