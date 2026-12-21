'use client'

import { AnimatePresence, motion } from 'motion/react'
import { BowIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { bob, notificationIn } from '@/lib/motion'

const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

interface ExtensionTipProps {
  storeUrl: string
  isOpen: boolean
  onClose: () => void
}

export function ExtensionTip({ storeUrl, isOpen, onClose }: ExtensionTipProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.aside
          {...notificationIn}
          aria-label={t('lists.editor.tip_title')}
          className="fixed bottom-8 left-12 z-40 hidden w-[420px] items-center gap-3.5 rounded-[20px] bg-inverse px-4 py-3.5 text-on-inverse shadow-float lg:flex"
        >
          <motion.span
            {...bob}
            aria-hidden="true"
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-paper-mint text-ink"
          >
            <BowIcon className="size-[26px]" />
          </motion.span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[15px] font-bold">{t('lists.editor.tip_title')}</p>
            <p className="text-[13px] text-on-inverse/80">{t('lists.editor.tip_body')}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <Button asChild variant="light" size="sm" className="text-ink">
              <a href={storeUrl} target={NEW_TAB_TARGET} rel={NEW_TAB_REL}>
                {t('lists.editor.tip_get_it')}
              </a>
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md text-xs text-on-inverse/80 underline-offset-4 outline-none hover:underline focus-ring"
            >
              {t('lists.editor.tip_not_now')}
            </button>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
