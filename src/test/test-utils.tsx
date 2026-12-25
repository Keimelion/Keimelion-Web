import { render, type RenderOptions, type RenderResult } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ComponentType, ReactElement, ReactNode } from 'react'
import { IntlProvider } from 'react-intl'
import { TooltipProvider } from '@/components/ui/tooltip'
import { enMessages } from '@/lib/i18n/messages/en'

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })
}

interface WrapperProps {
  children: ReactNode
}

export function createIntlWrapper(): ComponentType<WrapperProps> {
  return function IntlWrapper({ children }: WrapperProps): React.JSX.Element {
    return (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <TooltipProvider>{children}</TooltipProvider>
      </IntlProvider>
    )
  }
}

export function renderWithIntl(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult {
  return render(ui, { wrapper: createIntlWrapper(), ...options })
}

export function createQueryClientWrapper(): ComponentType<WrapperProps> {
  const client = createTestQueryClient()
  return function QueryClientWrapper({ children }: WrapperProps): React.JSX.Element {
    return (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QueryClientProvider client={client}>
          <TooltipProvider>{children}</TooltipProvider>
        </QueryClientProvider>
      </IntlProvider>
    )
  }
}

export function renderWithQueryClient(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult {
  return render(ui, { wrapper: createQueryClientWrapper(), ...options })
}
