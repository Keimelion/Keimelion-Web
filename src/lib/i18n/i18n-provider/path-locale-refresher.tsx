'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { readPathLocale } from '@/lib/i18n/localized-path'
import { useLocale } from '@/lib/i18n/use-locale'

export function PathLocaleRefresher(): null {
  const router = useRouter()
  const locale = useLocale()
  const pathLocale = readPathLocale(usePathname())
  const renderedRef = useRef({ locale, pathLocale })

  useEffect(() => {
    const previous = renderedRef.current
    renderedRef.current = { locale, pathLocale }
    if (previous.pathLocale === pathLocale || previous.locale === locale) return
    router.refresh()
  }, [locale, pathLocale, router])

  return null
}
