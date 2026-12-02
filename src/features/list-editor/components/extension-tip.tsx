'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { BowIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { bob, toastIn } from '@/lib/motion'

interface ExtensionTipProps {
  isOpen: boolean
  onClose: () => void
}

export function ExtensionTip({ isOpen, onClose }: ExtensionTipProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.aside
          {...toastIn}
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
              <Link href={AppPaths.EXTENSION}>{t('lists.editor.tip_get_it')}</Link>
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md text-xs text-on-inverse/80 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {t('lists.editor.tip_not_now')}
            </button>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
