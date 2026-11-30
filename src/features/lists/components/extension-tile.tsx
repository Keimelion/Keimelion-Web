'use client'

import Link from 'next/link'
import { BowIcon, CloseIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useExtensionTileDismissal } from '@/features/lists/hooks/use-extension-tile-dismissal'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ExtensionTile(): React.JSX.Element | null {
  const t = useTranslate()
  const { isDismissed, dismiss } = useExtensionTileDismissal()
  if (isDismissed) return null
  return (
    <li className="relative hidden min-h-[198px] flex-col gap-4 rounded-card bg-inverse p-[18px] text-on-inverse lg:flex">
      <BrowserBar />
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2 text-on-inverse shadow-none hover:bg-on-inverse/10"
        aria-label={t('lists.extension_tile.dismiss')}
        onClick={dismiss}
      >
        <CloseIcon />
      </Button>
      <h3 className="text-xl leading-6">{t('lists.extension_tile.title')}</h3>
      <div className="mt-auto flex items-center justify-between gap-3">
        <p className="text-sm">{t('lists.extension_tile.description')}</p>
        <Button asChild variant="light" size="sm">
          <Link href={AppPaths.EXTENSION}>{t('lists.extension_tile.get_it')}</Link>
        </Button>
      </div>
    </li>
  )
}

function BrowserBar(): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-48 items-center gap-1.5 rounded-lg bg-on-inverse/10 px-2"
    >
      <span className="size-1.5 rounded-pill bg-danger" />
      <span className="size-1.5 rounded-pill bg-warning" />
      <span className="mx-1 h-2 flex-1 rounded-pill bg-on-inverse/20" />
      <span className="flex size-5 items-center justify-center rounded-md bg-raised text-brand">
        <BowIcon className="size-4" />
      </span>
    </span>
  )
}
