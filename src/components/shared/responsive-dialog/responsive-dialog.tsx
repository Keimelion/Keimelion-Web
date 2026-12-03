'use client'

import { BottomSheet } from '@/components/shared/bottom-sheet'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { cn } from '@/lib/utils'

export const ResponsiveDialogSizes = {
  DEFAULT: 'default',
  WIDE: 'wide',
} as const

export type ResponsiveDialogSize =
  (typeof ResponsiveDialogSizes)[keyof typeof ResponsiveDialogSizes]

interface ResponsiveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description: string | null
  footer: React.ReactNode
  size?: ResponsiveDialogSize
  children: React.ReactNode
}

export function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = ResponsiveDialogSizes.DEFAULT,
  children,
}: ResponsiveDialogProps): React.JSX.Element {
  const isDesktop = useIsDesktopViewport()
  if (!isDesktop) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange} title={title} description={description}>
        <div className="mt-4 flex min-w-0 flex-col gap-4">{children}</div>
        {footer === null ? null : <div className="mt-5 flex flex-col-reverse gap-2">{footer}</div>}
      </BottomSheet>
    )
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'max-h-[calc(100dvh-2rem)]',
          size === ResponsiveDialogSizes.WIDE && 'max-w-3xl',
        )}
        {...(description === null ? { 'aria-describedby': undefined } : {})}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description === null ? null : <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="-m-1 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto p-1">
          {children}
        </div>
        {footer === null ? null : <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}
