import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { useTranslate } from '@/lib/i18n/use-translate'
import { I18nProvider } from './i18n-provider'
import { PathLocaleRefresher } from './path-locale-refresher'

const navigation = vi.hoisted(() => ({ pathname: '/lists', refresh: vi.fn() }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => navigation,
}))

function ThemeLabel(): React.JSX.Element {
  const t = useTranslate()
  return <p>{t('common.theme_picker.light')}</p>
}

beforeEach(() => {
  navigation.pathname = '/lists'
  navigation.refresh.mockClear()
  useLocaleStore.setState({ locale: 'en' })
})

describe('I18nProvider', () => {
  it('server-renders with the request locale so hydration matches the server HTML', () => {
    useLocaleStore.setState({ locale: 'fr' })
    const html = renderToString(
      <I18nProvider requestLocale="en">
        <ThemeLabel />
      </I18nProvider>,
    )
    expect(html).toContain('Light')
  })

  it('renders the catalog of the store locale', () => {
    useLocaleStore.setState({ locale: 'fr' })
    render(
      <I18nProvider requestLocale="en">
        <ThemeLabel />
      </I18nProvider>,
    )
    expect(screen.getByText('Clair')).toBeInTheDocument()
  })

  it('switches catalog and document language when the locale changes', () => {
    render(
      <I18nProvider requestLocale="en">
        <ThemeLabel />
      </I18nProvider>,
    )
    expect(screen.getByText('Light')).toBeInTheDocument()

    act(() => {
      useLocaleStore.getState().setLocale('fr')
    })

    expect(screen.getByText('Clair')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('fr')
  })

  it('follows the language of the address over the stored one', () => {
    navigation.pathname = '/fr/browse'
    render(
      <I18nProvider requestLocale="fr">
        <ThemeLabel />
      </I18nProvider>,
    )

    expect(screen.getByText('Clair')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('fr')
    expect(navigation.refresh).not.toHaveBeenCalled()
  })

  it('refreshes the server components when leaving an address in another language', () => {
    navigation.pathname = '/fr/browse'
    const { rerender } = render(
      <I18nProvider requestLocale="fr">
        <PathLocaleRefresher />
        <ThemeLabel />
      </I18nProvider>,
    )

    navigation.pathname = '/lists'
    rerender(
      <I18nProvider requestLocale="fr">
        <PathLocaleRefresher />
        <ThemeLabel />
      </I18nProvider>,
    )

    expect(screen.getByText('Light')).toBeInTheDocument()
    expect(navigation.refresh).toHaveBeenCalledTimes(1)
  })
})
