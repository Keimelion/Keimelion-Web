'use client'

import { ExternalIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ExtensionScene } from '@/features/home/components/extension-scene'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsOnScreen } from '@/lib/use-is-on-screen'
import { cn } from '@/lib/utils'

const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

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
        '@container overflow-hidden rounded-[24px] bg-object-ink text-object-cream dark:bg-sunken',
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
            className="mt-1 max-w-full bg-object-cream text-object-ink hover:bg-object-cream/90"
          >
            <a href={storeUrl} target={NEW_TAB_TARGET} rel={NEW_TAB_REL}>
              {t('browse.promo.extension_action')}
              <ExternalIcon className="promo-card-external size-4" />
            </a>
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
