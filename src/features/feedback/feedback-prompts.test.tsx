import { act, renderHook } from '@testing-library/react'
import { QueryClientProvider, useMutation } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/test/test-utils'
import { askAboutMoment, clearPendingMoment } from './feedback-moments'
import {
  canPrompt,
  EMPTY_PROMPT_HISTORY,
  isWithinFirstWeek,
  PROMPT_COOLDOWN_MS,
  readPromptHistory,
  recordPrompt,
} from './feedback-prompts'
import { MOMENT_PROMPT_DELAY_MS, useMomentPrompt } from './hooks/use-moment-prompt'

const LEA_ID = '6f1c2b8e-4c1d-4f7a-9a51-1d2e3f4a5b6c'
const AXEL_ID = '8a2d3c4b-5e6f-4a1b-8c9d-0e1f2a3b4c5d'
const NOW = new Date('2026-12-05T10:00:00Z').getTime()
const DAY_MS = 24 * 60 * 60 * 1000
const LEA = { userId: LEA_ID, createdAt: new Date(NOW - DAY_MS) }
const LONGTIME_LEA = { userId: LEA_ID, createdAt: new Date(NOW - 90 * DAY_MS) }
const GUEST = { userId: null, createdAt: null }

describe('prompt rules', () => {
  it('asks about a moment only once', () => {
    const history = recordPrompt(EMPTY_PROMPT_HISTORY, 'first_list', NOW)

    expect(canPrompt(EMPTY_PROMPT_HISTORY, 'first_list', NOW)).toBe(true)
    expect(canPrompt(history, 'first_list', NOW + PROMPT_COOLDOWN_MS * 4)).toBe(false)
  })

  it('never asks more than once a week', () => {
    const history = recordPrompt(EMPTY_PROMPT_HISTORY, 'first_list', NOW)

    expect(canPrompt(history, 'first_share', NOW + 6 * DAY_MS)).toBe(false)
    expect(canPrompt(history, 'first_share', NOW + PROMPT_COOLDOWN_MS)).toBe(true)
  })

  it('counts the first week from the account creation', () => {
    const createdAt = new Date(NOW - 6 * DAY_MS)

    expect(isWithinFirstWeek(createdAt, NOW)).toBe(true)
    expect(isWithinFirstWeek(createdAt, NOW + DAY_MS)).toBe(false)
  })

  it('ignores a tampered history', () => {
    localStorage.setItem(`keimelion_feedback_prompts:${LEA_ID}`, '{"askedMoments":["nope"]}')

    expect(readPromptHistory(LEA_ID)).toEqual(EMPTY_PROMPT_HISTORY)
  })
})

describe('useMomentPrompt', () => {
  let client = createTestQueryClient()

  function wrapper({ children }: { children: ReactNode }): React.JSX.Element {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    vi.setSystemTime(NOW)
    client = createTestQueryClient()
    localStorage.clear()
    clearPendingMoment()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  async function waitForPromptDelay(): Promise<void> {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(MOMENT_PROMPT_DELAY_MS)
    })
  }

  it('shows the moment once things have settled, then never again for that user', async () => {
    const { result } = renderHook(() => useMomentPrompt(LEA), { wrapper })

    act(() => {
      askAboutMoment('first_list')
    })
    expect(result.current.moment).toBeNull()
    await waitForPromptDelay()
    expect(result.current.moment).toBe('first_list')

    act(() => {
      result.current.dismiss()
    })
    vi.setSystemTime(NOW + PROMPT_COOLDOWN_MS * 2)
    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()
    expect(result.current.moment).toBeNull()
  })

  it('never asks an account older than a week', async () => {
    const { result } = renderHook(() => useMomentPrompt(LONGTIME_LEA), { wrapper })

    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()

    expect(result.current.moment).toBeNull()
  })

  it('drops a moment held back by the weekly limit instead of asking it later', async () => {
    const { result } = renderHook(() => useMomentPrompt(LEA), { wrapper })
    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()
    act(() => {
      result.current.dismiss()
    })
    vi.setSystemTime(NOW + DAY_MS)
    act(() => {
      askAboutMoment('first_share')
    })
    await waitForPromptDelay()

    expect(readPromptHistory(LEA_ID).askedMoments).toEqual(['first_list', 'first_share'])
  })

  it('forgets a moment raised while nobody is signed in', async () => {
    const { result, rerender } = renderHook(({ account }) => useMomentPrompt(account), {
      wrapper,
      initialProps: { account: GUEST as typeof LEA | typeof GUEST },
    })

    act(() => {
      askAboutMoment('first_share')
    })
    rerender({ account: LEA })
    await waitForPromptDelay()

    expect(result.current.moment).toBeNull()
  })

  it('waits a week before the next moment', async () => {
    const { result } = renderHook(() => useMomentPrompt(LEA), { wrapper })
    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()
    act(() => {
      result.current.dismiss()
    })

    vi.setSystemTime(NOW + 3 * DAY_MS)
    act(() => {
      askAboutMoment('first_share')
    })
    await waitForPromptDelay()

    expect(result.current.moment).toBeNull()
  })

  it('keeps the history per user', async () => {
    localStorage.setItem(
      `keimelion_feedback_prompts:${AXEL_ID}`,
      JSON.stringify(recordPrompt(EMPTY_PROMPT_HISTORY, 'first_list', NOW)),
    )
    const { result } = renderHook(() => useMomentPrompt(LEA), { wrapper })

    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()

    expect(result.current.moment).toBe('first_list')
  })

  it('never asks a guest', async () => {
    const { result } = renderHook(() => useMomentPrompt(GUEST), { wrapper })

    act(() => {
      askAboutMoment('first_list')
    })
    await waitForPromptDelay()

    expect(result.current.moment).toBeNull()
  })

  it('holds the question while something is being added, reserved or deleted', async () => {
    let finishSaving = (): void => undefined
    const { result } = renderHook(
      () => {
        const saving = useMutation({
          mutationFn: () =>
            new Promise<void>((resolve) => {
              finishSaving = resolve
            }),
        })
        return { prompt: useMomentPrompt(LEA), saving }
      },
      { wrapper },
    )

    act(() => {
      result.current.saving.mutate()
      askAboutMoment('first_gift_from_link')
    })
    await waitForPromptDelay()
    expect(result.current.prompt.moment).toBeNull()

    await act(async () => {
      finishSaving()
      await vi.advanceTimersByTimeAsync(0)
    })
    await waitForPromptDelay()
    expect(result.current.prompt.moment).toBe('first_gift_from_link')
  })

  it('holds the question while a sheet or dialog covers the page', async () => {
    document.body.setAttribute('data-scroll-locked', '1')
    const { result } = renderHook(() => useMomentPrompt(LEA), { wrapper })

    act(() => {
      askAboutMoment('first_share')
    })
    await waitForPromptDelay()
    expect(result.current.moment).toBeNull()

    await act(async () => {
      document.body.removeAttribute('data-scroll-locked')
      await Promise.resolve()
    })
    await waitForPromptDelay()
    expect(result.current.moment).toBe('first_share')
  })
})
