import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CONTENT_CHANGE_TRANSITION } from './motion-tokens'
import { useAnimatedHeight } from './use-animated-height'

const TRANSITION = { ...CONTENT_CHANGE_TRANSITION, duration: 0.05 }
const LINE_HEIGHT_PX = 100
const reducedMotion = vi.hoisted(() => ({ isOn: false }))

vi.mock('./use-should-reduce-motion', () => ({
  useShouldReduceMotion: () => reducedMotion.isOn,
}))

function Lines(): React.JSX.Element {
  const { containerRef, animateChange } = useAnimatedHeight(TRANSITION)
  const [count, setCount] = useState(3)
  return (
    <>
      <div ref={containerRef} data-testid="container" data-count={count} />
      {[1, 2, 3].map((choice) => (
        <button
          key={choice}
          onClick={() => {
            animateChange(() => {
              setCount(choice)
            })
          }}
        >
          {choice}
        </button>
      ))}
    </>
  )
}

function choose(count: number): Promise<void> {
  return userEvent.click(screen.getByRole('button', { name: String(count) }))
}

describe('useAnimatedHeight', () => {
  beforeEach(() => {
    reducedMotion.isOn = false
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const heldHeight = Number.parseFloat(this.style.height)
      const naturalHeight = Number(this.dataset.count) * LINE_HEIGHT_PX
      return new DOMRect(0, 0, 0, Number.isNaN(heldHeight) ? naturalHeight : heldHeight)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('holds the height during the change, then gives the natural one back', async () => {
    render(<Lines />)
    const container = screen.getByTestId('container')

    await choose(1)
    await choose(2)

    expect(container).toHaveAttribute('data-count', '2')
    expect(container.style.height).not.toBe('')
    await waitFor(() => {
      expect(container).toHaveAttribute('style', '')
    })
  })

  it('only fades when the height stays the same', async () => {
    render(<Lines />)

    await choose(3)

    expect(screen.getByTestId('container').style.height).toBe('')
    expect(screen.getByTestId('container').style.opacity).not.toBe('')
  })

  it('changes at once under reduced motion', async () => {
    reducedMotion.isOn = true
    render(<Lines />)

    await choose(1)

    expect(screen.getByTestId('container')).toHaveAttribute('data-count', '1')
    expect(screen.getByTestId('container').style.height).toBe('')
  })
})
