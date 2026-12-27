'use client'

import { Button } from '@/components/ui/button'
import { useOpenGiftForm } from '@/features/browse/hooks/use-open-gift-form'
import { ExtensionPresences, useExtensionPresence } from '@/lib/extension-presence'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { cn } from '@/lib/utils'
import { ExtensionDemo } from './extension-demo'

const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

const ACTION_CLASS_NAME = 'mt-1 bg-object-cream text-object-ink hover:bg-object-cream/90'

const COLUMN_SPAN_CLASS_NAMES: ReadonlyMap<number, string> = new Map([
  [1, 'lg:col-span-1'],
  [2, 'lg:col-span-2'],
  [3, 'lg:col-span-3'],
  [4, 'lg:col-span-4'],
])

interface PromoCardProps {
  columnSpan: number
}

export function PromoCard({ columnSpan }: PromoCardProps): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  const isExtensionInstalled = useExtensionPresence() === ExtensionPresences.INSTALLED
  const { openByHand } = useOpenGiftForm()
  const storeUrl = getExtensionStoreUrl()
  const isExtensionPromoted = isDesktop && !isExtensionInstalled && storeUrl !== null
  return (
    <li
      className={cn(
        'relative col-span-2 flex items-center overflow-hidden rounded-[24px] bg-object-ink text-object-cream @container lg:min-h-[352px] dark:bg-sunken',
        COLUMN_SPAN_CLASS_NAMES.get(columnSpan),
      )}
    >
      {isExtensionPromoted ? (
        <>
          <PromoText
            titleId="browse.promo.extension_title"
            descriptionId="browse.promo.extension_description"
          >
            <Button asChild variant="light" className={ACTION_CLASS_NAME}>
              <a href={storeUrl} target={NEW_TAB_TARGET} rel={NEW_TAB_REL}>
                {t('browse.promo.extension_action')}
              </a>
            </Button>
          </PromoText>
          <ExtensionDemo />
        </>
      ) : (
        <PromoText
          titleId="browse.promo.by_hand_title"
          descriptionId="browse.promo.by_hand_description"
        >
          <Button variant="light" className={ACTION_CLASS_NAME} onClick={openByHand}>
            {t('browse.promo.by_hand_action')}
          </Button>
        </PromoText>
      )}
    </li>
  )
}

interface PromoTextProps {
  titleId: MessageId
  descriptionId: MessageId
  children: React.ReactNode
}

function PromoText({ titleId, descriptionId, children }: PromoTextProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="relative z-10 flex w-[300px] max-w-full flex-col items-start gap-3 p-6 lg:py-7 lg:pr-0 lg:pl-[30px]">
      <p className="font-hand text-[27px] leading-[26px] font-bold text-object-blush">
        {t('browse.promo.kicker')}
      </p>
      <h3 className="text-[31px] leading-[33px]">{t(titleId)}</h3>
      <p className="text-[15px] leading-[22px] text-on-footer">{t(descriptionId)}</p>
      {children}
    </div>
  )
}
