'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'motion/react'
import { CloseIcon } from '@/components/icons'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useReturnFocusToOpener } from '@/components/ui/use-return-focus-to-opener'
import { useTranslate } from '@/lib/i18n/use-translate'
import { scrim, sheetUp } from '@/lib/motion'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { cn } from '@/lib/utils'

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  action: React.ReactNode
  aside: React.ReactNode
  children: React.ReactNode
}

export function FormDialog(props: FormDialogProps): React.JSX.Element {
  const isDesktop = useIsDesktopViewport()
  if (isDesktop) return <DesktopFormDialog {...props} />
  return <FullScreenFormSheet {...props} />
}

function DesktopFormDialog({
  open,
  onOpenChange,
  title,
  aside,
  children,
}: FormDialogProps): React.JSX.Element {
  const hasAside = aside !== null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className={cn(
          'max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-[30px] p-[30px]',
          hasAside ? 'grid max-w-[900px] grid-cols-[330px_minmax(0,1fr)] gap-[30px]' : 'max-w-xl',
        )}
      >
        {hasAside ? <div className="min-w-0">{aside}</div> : null}
        <div className="flex min-w-0 flex-col gap-3.5">
          <DialogTitle className="pr-10 text-[30px] leading-9">{title}</DialogTitle>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function FullScreenFormSheet({
  open,
  onOpenChange,
  title,
  action,
  aside,
  children,
}: FormDialogProps): React.JSX.Element {
  const t = useTranslate()
  const returnFocus = useReturnFocusToOpener()
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-scrim" {...scrim} />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content
              asChild
              forceMount
              aria-describedby={undefined}
              {...returnFocus}
            >
              <motion.div
                className="fixed inset-0 z-50 mx-auto flex w-full flex-col overflow-y-auto bg-surface text-ink outline-none md:max-w-tablet"
                {...sheetUp}
              >
                <div className="sticky top-0 z-10 grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-2 bg-surface px-4 py-1">
                  <DialogPrimitive.Close className="touch-target inline-flex size-10 cursor-pointer items-center justify-center justify-self-start rounded-pill text-ink transition-press outline-none hover:bg-sunken focus-ring">
                    <CloseIcon className="size-5" />
                    <span className="sr-only">{t('common.dialog.close')}</span>
                  </DialogPrimitive.Close>
                  <DialogPrimitive.Title className="truncate font-sans text-base font-bold tracking-normal">
                    {title}
                  </DialogPrimitive.Title>
                  <div className="justify-self-end">{action}</div>
                </div>
                <div className="flex flex-col gap-4 px-4 pt-2 pb-8">
                  {aside}
                  {children}
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
