'use client'

import { BowIcon } from '@/components/icons'
import { ExtensionStoreLink } from '@/components/shared/extension-store-link'
import { Button } from '@/components/ui/button'
import { CloseButton } from '@/components/ui/close-button'
import { useExtensionTileDismissal } from '@/features/lists/hooks/use-extension-tile-dismissal'
import { ExtensionPresences, useExtensionPresence } from '@/lib/extension-presence'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ExtensionTileProps {
  storeUrl: string
}

export function ExtensionTile({ storeUrl }: ExtensionTileProps): React.JSX.Element | null {
  const t = useTranslate()
  const { isDismissed, dismiss } = useExtensionTileDismissal()
  const presence = useExtensionPresence()
  if (isDismissed || presence !== ExtensionPresences.ABSENT) return null
  return (
    <li className="relative col-span-full hidden items-center gap-5 rounded-card bg-inverse p-[18px] pr-16 text-on-inverse min-[1081px]:nth-[3n]:col-span-1 min-[1081px]:nth-[3n]:flex-col min-[1081px]:nth-[3n]:items-stretch min-[1081px]:nth-[3n]:gap-3 min-[1081px]:nth-[3n]:pr-[18px] min-[1081px]:nth-[3n]:*:last:items-end min-[1081px]:nth-[3n]:**:whitespace-normal lg:flex">
      <BrowserBar />
      <CloseButton
        label={t('lists.extension_tile.dismiss')}
        className="absolute top-2 right-2 text-on-inverse"
        onClick={dismiss}
      />
      <h3 className="text-xl leading-6">{t('lists.extension_tile.title')}</h3>
      <div className="flex flex-1 items-center justify-between gap-3">
        <p className="text-sm whitespace-nowrap">{t('lists.extension_tile.description')}</p>
        <Button asChild variant="light" size="sm">
          <ExtensionStoreLink storeUrl={storeUrl}>
            {t('lists.extension_tile.get_it')}
          </ExtensionStoreLink>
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
