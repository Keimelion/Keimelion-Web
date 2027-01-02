import type { Locator, Page } from '@playwright/test'

const RECORDING_MS = 900

export interface RecordedFrame {
  height: number
  scrollTop: number
}

export async function recordFrames(
  page: Page,
  list: Locator,
  act: () => Promise<void>,
): Promise<RecordedFrame[]> {
  const container = await list.evaluateHandle((element) => element.parentElement ?? element)
  const recording = await page.evaluateHandle(
    ({ element, duration }) => {
      const frames: { height: number; scrollTop: number }[] = []
      const end = performance.now() + duration
      const isDone = new Promise<void>((resolve) => {
        const record = (): void => {
          frames.push({
            height: element.getBoundingClientRect().height,
            scrollTop: window.scrollY,
          })
          if (performance.now() > end) {
            resolve()
            return
          }
          requestAnimationFrame(record)
        }
        record()
      })
      return { frames, isDone }
    },
    { element: container, duration: RECORDING_MS },
  )
  await act()
  return recording.evaluate(async ({ frames, isDone }) => {
    await isDone
    return frames
  })
}
