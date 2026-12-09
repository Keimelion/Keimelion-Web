'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ShareIcon } from '@/components/icons'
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
    <div className="flex min-h-12 items-center justify-between gap-2 lg:gap-4">
      <Link
        href={AppPaths.LISTS}
        className="touch-target inline-flex size-10 items-center justify-center rounded-pill text-ink transition-press outline-none hover:bg-sunken focus-ring lg:hidden"
      >
        <ChevronLeftIcon className="size-[22px]" />
        <span className="sr-only">{t('lists.overview.title')}</span>
      </Link>
      <nav aria-label={t('lists.editor.breadcrumb')} className="hidden min-w-0 lg:block">
        <ol className="flex min-w-0 items-center gap-2 text-[15px]">
          <li className="shrink-0">
            <Link
              href={AppPaths.LISTS}
              className="inline-flex h-9 items-center gap-1.5 rounded-pill bg-raised pr-3.5 pl-2 font-bold text-ink shadow-card transition-press outline-none hover:bg-surface focus-ring"
            >
              <ChevronLeftIcon className="size-[18px]" />
              {t('lists.overview.title')}
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted-foreground">
            /
          </li>
          <li aria-current="page" className="min-w-0 truncate font-semibold text-muted-foreground">
            {listTitle}
          </li>
        </ol>
      </nav>
      <Button variant="light" size="icon-sm" className="size-10 lg:hidden" onClick={onShare}>
        <ShareIcon />
        <span className="sr-only">{t('share.open')}</span>
      </Button>
    </div>
  )
}
