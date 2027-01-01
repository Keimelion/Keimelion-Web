import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { holdAtLeast } from './hold-at-least'

const HOLD_MS = 1000

describe('holdAtLeast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps a quick answer until the duration has passed', async () => {
    const onDone = vi.fn()
    void holdAtLeast(Promise.resolve('answer'), HOLD_MS).then(onDone)

    await vi.advanceTimersByTimeAsync(HOLD_MS - 1)
    expect(onDone).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onDone).toHaveBeenCalledExactlyOnceWith('answer')
  })

  it('keeps a quick failure until the duration has passed', async () => {
    const onFailure = vi.fn()
    const failure = new Error('refused')
    void holdAtLeast(Promise.reject(failure), HOLD_MS).catch(onFailure)

    await vi.advanceTimersByTimeAsync(HOLD_MS - 1)
    expect(onFailure).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onFailure).toHaveBeenCalledExactlyOnceWith(failure)
  })

  it('adds no wait to an answer slower than the duration', async () => {
    const onDone = vi.fn()
    const slowAnswer = new Promise((resolve) => {
      setTimeout(resolve, HOLD_MS * 2)
    })
    void holdAtLeast(slowAnswer, HOLD_MS).then(onDone)

    await vi.advanceTimersByTimeAsync(HOLD_MS * 2)
    expect(onDone).toHaveBeenCalledOnce()
  })
})
