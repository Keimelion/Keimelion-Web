import { vi } from 'vitest'

const LOADED_WIDTH = 300

interface ImageLoadingMock {
  isLoaded: boolean
}

export function mockImageLoading({ isLoaded }: ImageLoadingMock): void {
  vi.stubGlobal(
    'Image',
    class extends EventTarget {
      src = ''
      complete = true
      naturalWidth = isLoaded ? LOADED_WIDTH : 0
    },
  )
}
