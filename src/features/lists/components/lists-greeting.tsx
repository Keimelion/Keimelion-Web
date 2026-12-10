'use client'

import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsHydrated } from '@/lib/use-is-hydrated'

export function ListsGreeting(): React.JSX.Element {
  const t = useTranslate()
  const isHydrated = useIsHydrated()
  const loadedName = useCurrentUser().data?.username ?? null
  const userName = isHydrated ? loadedName : null
  return (
    <p className="min-h-6 font-hand text-[26px] leading-6 font-semibold text-hand lg:text-3xl">
      {userName === null
        ? t('lists.overview.greeting_anonymous')
        : t('lists.overview.greeting', { name: userName })}
    </p>
  )
}
