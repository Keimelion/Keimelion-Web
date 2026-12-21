'use client'

import { usePathname } from 'next/navigation'
import { LocalePicker } from '@/components/shared/locale-picker'
import { isLocalizedPath } from '@/lib/i18n/localized-path'

export function FooterLocalePicker(): React.JSX.Element | null {
  if (!isLocalizedPath(usePathname())) return null
  return <LocalePicker className="text-on-footer hover:bg-on-footer/10 hover:text-on-footer" />
}
