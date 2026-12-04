'use client'

import Link from 'next/link'
import { ChevronLeftIcon, EditIcon, ShareIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ModeSwitch } from '@/features/list-editor/components/mode-switch'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface EditorToolbarProps {
  listTitle: string
  onEditDetails: () => void
  onShare: () => void
}

export function EditorToolbar({
  listTitle,
  onEditDetails,
  onShare,
}: EditorToolbarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-2 lg:flex lg:justify-between lg:gap-4">
      <Link
        href={AppPaths.LISTS}
        className="touch-target inline-flex size-10 justify-self-start items-center justify-center rounded-pill text-ink transition-press outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:hidden"
      >
        <ChevronLeftIcon className="size-[22px]" />
        <span className="sr-only">{t('lists.overview.title')}</span>
      </Link>
      <nav aria-label={t('lists.editor.breadcrumb')} className="hidden min-w-0 lg:block">
        <ol className="flex min-w-0 items-center gap-2 text-[15px]">
          <li className="shrink-0">
            <Link
              href={AppPaths.LISTS}
              className="inline-flex h-9 items-center gap-1.5 rounded-pill bg-raised pr-3.5 pl-2 font-bold text-ink shadow-card transition-press outline-none hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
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
      <div className="flex items-center gap-2.5">
        <ModeSwitch />
        <Button variant="light" size="sm" className="hidden lg:inline-flex" onClick={onEditDetails}>
          <EditIcon />
          {t('lists.editor.edit_details')}
        </Button>
      </div>
      <div className="flex items-center gap-2 justify-self-end lg:hidden">
        <Button variant="light" size="icon-sm" className="size-10" onClick={onEditDetails}>
          <EditIcon />
          <span className="sr-only">{t('lists.editor.edit_details')}</span>
        </Button>
        <Button variant="light" size="icon-sm" className="size-10" onClick={onShare}>
          <ShareIcon />
          <span className="sr-only">{t('share.open')}</span>
        </Button>
      </div>
    </div>
  )
}
