'use client'

import Link from 'next/link'
import { localizePath } from '@/lib/i18n/localized-path'
import { useLocale } from '@/lib/i18n/use-locale'

interface AppLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
  href: string
}

export function AppLink({ href, ...props }: AppLinkProps): React.JSX.Element {
  const locale = useLocale()
  return <Link href={localizePath(href, locale)} {...props} />
}
