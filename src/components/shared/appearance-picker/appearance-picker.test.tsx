import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { AppearancePicker } from './appearance-picker'

const setThemeMock = vi.fn()
const themeState: { theme: string | undefined } = { theme: undefined }

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: themeState.theme, setTheme: setThemeMock }),
}))

beforeEach(() => {
  setThemeMock.mockClear()
  themeState.theme = undefined
})

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
})

describe('AppearancePicker', () => {
  it('offers light, dark and system, with system checked by default', () => {
    renderWithIntl(<AppearancePicker label="Appearance" />)

    expect(screen.getByRole('radiogroup', { name: 'Appearance' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Light' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Dark' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
  })

  it('keeps each preview in its own theme, the system one split in two', () => {
    const { container } = renderWithIntl(<AppearancePicker label="Appearance" />)

    const lightPreview = container.querySelector('[data-theme-preview="light"]')
    const darkPreview = container.querySelector('[data-theme-preview="dark"]')
    const systemPreview = container.querySelector('[data-theme-preview="system"]')
    expect(lightPreview?.querySelectorAll('.light')).toHaveLength(1)
    expect(darkPreview?.querySelectorAll('.dark')).toHaveLength(1)
    expect(systemPreview?.querySelectorAll('.light, .dark')).toHaveLength(2)
  })

  it('applies the chosen theme at once', async () => {
    const user = userEvent.setup()
    renderWithIntl(<AppearancePicker label="Appearance" />)

    await user.click(screen.getByRole('radio', { name: 'Dark' }))

    expect(setThemeMock).toHaveBeenCalledWith('dark')
  })

  it('selects a theme from a click on its preview', async () => {
    themeState.theme = 'dark'
    const user = userEvent.setup()
    const { container } = renderWithIntl(<AppearancePicker label="Appearance" />)

    const lightPreview = container.querySelector('[data-theme-preview="light"]')
    if (lightPreview === null) throw new Error('Light preview not rendered')
    await user.click(lightPreview)

    expect(setThemeMock).toHaveBeenCalledWith('light')
  })

  it('cross-fades the change through a view transition when supported', async () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update()
    })
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    })
    const user = userEvent.setup()
    renderWithIntl(<AppearancePicker label="Appearance" />)

    await user.click(screen.getByRole('radio', { name: 'Light' }))

    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(setThemeMock).toHaveBeenCalledWith('light')
  })
})
