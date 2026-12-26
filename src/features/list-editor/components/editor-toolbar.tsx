'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ShareIcon } from '@/components/icons'
import { Breadcrumb } from '@/components/shared/breadcrumb'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface EditorToolbarProps {
  listTitle: string
  onShare: () => void
}

export function EditorToolbar({ listTitle, onShare }: EditorToolbarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-h-12 items-center justify-between gap-2 lg:min-h-9">
      <Link
        href={AppPaths.LISTS}
        className="touch-target inline-flex size-10 items-center justify-center rounded-pill text-ink transition-press outline-none hover:bg-sunken focus-ring lg:hidden"
      >
        <ChevronLeftIcon className="size-[22px]" />
        <span className="sr-only">{t('lists.overview.title')}</span>
      </Link>
      <Breadcrumb
        label={t('lists.editor.breadcrumb')}
        links={[{ href: AppPaths.LISTS, label: t('lists.overview.title') }]}
        currentLabel={listTitle}
        className="hidden lg:block"
      />
      <Button variant="light" size="icon-sm" className="size-10 lg:hidden" onClick={onShare}>
        <ShareIcon />
        <span className="sr-only">{t('share.open')}</span>
      </Button>
    </div>
  )
}
