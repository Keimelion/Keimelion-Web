'use client'

import { ExternalIcon } from '@/components/icons'
import { ExtensionStoreLink } from '@/components/shared/extension-store-link'
import { Button } from '@/components/ui/button'
import { ExtensionScene } from '@/components/shared/extension-scene'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsOnScreen } from '@/lib/use-is-on-screen'
import { cn } from '@/lib/utils'

const COLUMN_SPAN_CLASS_NAMES: ReadonlyMap<number, string> = new Map([
  [1, 'col-span-1'],
  [2, 'col-span-2'],
  [3, 'col-span-3'],
  [4, 'col-span-4'],
])

interface PromoCardProps {
  storeUrl: string
  columnSpan: number
}

export function PromoCard({ storeUrl, columnSpan }: PromoCardProps): React.JSX.Element {
  const t = useTranslate()
  const { ref, isOnScreen } = useIsOnScreen<HTMLLIElement>()
  return (
    <li
      ref={ref}
      className={cn(
        '@container relative overflow-hidden rounded-[24px] bg-object-ink text-object-cream dark:bg-sunken',
        COLUMN_SPAN_CLASS_NAMES.get(columnSpan),
      )}
    >
      <div className="promo-card">
        <div className="promo-card-text">
          <p className="promo-card-kicker font-hand text-[27px] leading-[26px] font-bold text-object-blush">
            {t('browse.promo.kicker')}
          </p>
          <h3 className="promo-card-title">{t('browse.promo.extension_title')}</h3>
          <p className="promo-card-description text-[15px] leading-[22px] text-on-footer">
            {t('browse.promo.extension_description')}
          </p>
          <Button
            asChild
            variant="light"
            className="static mt-1 max-w-full bg-object-cream text-object-ink hover:bg-object-cream/90 after:absolute after:inset-0 after:z-10"
          >
            <ExtensionStoreLink storeUrl={storeUrl}>
              {t('browse.promo.extension_action')}
              <ExternalIcon className="promo-card-external size-4" />
            </ExtensionStoreLink>
          </Button>
        </div>
        <div aria-hidden="true" className="promo-card-scene">
          <div>
            <ExtensionScene isPlaying={isOnScreen} />
          </div>
        </div>
      </div>
    </li>
  )
}
