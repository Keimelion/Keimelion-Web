'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { ChevronLeftIcon, LockIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ListEditorLoadError } from '@/features/list-editor/components/list-editor-load-error'
import { useList } from '@/features/list-editor/hooks/use-list'
import type { EditorList } from '@/features/list-editor/list-editor'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { QrCard } from '@/features/share/components/qr-card'
import { buildShareLink, isListPublic } from '@/features/share/share'
import { buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

const CARDS_PER_SHEET = 4
const CARD_SLOTS = Array.from({ length: CARDS_PER_SHEET }, (_slot, position) => position)
const SHEET_CLASS_NAME =
  'qr-print-sheet light grid aspect-[210/297] w-[620px] shrink-0 grid-cols-2 grid-rows-2 gap-[18px] rounded-[6px] bg-raised p-6 shadow-float [print-color-adjust:exact] print:h-[296mm] print:w-[210mm] print:overflow-hidden print:rounded-none print:shadow-none'

interface QrPrintSheetProps {
  listId: string
}

export function QrPrintSheet({ listId }: QrPrintSheetProps): React.JSX.Element {
  const listQuery = useList(listId)
  const occasionTypesQuery = useOccasionTypes()
  const list = listQuery.data
  if (list === undefined) {
    if (listQuery.isError) {
      return (
        <div className="mx-auto w-full max-w-form px-4 py-10">
          <ListEditorLoadError
            error={listQuery.error}
            isRetrying={listQuery.isFetching}
            onRetry={() => void listQuery.refetch()}
          />
        </div>
      )
    }
    return <PrintSheetSkeleton />
  }
  if (occasionTypesQuery.isPending) return <PrintSheetSkeleton />
  const occasionSlug =
    occasionTypesQuery.data?.find(({ id }) => id === list.occasionTypeId)?.slug ?? null
  return <PrintableSheet list={list} occasionSlug={occasionSlug} />
}

interface PrintableSheetProps {
  list: EditorList
  occasionSlug: string | null
}

function PrintableSheet({ list, occasionSlug }: PrintableSheetProps): React.JSX.Element {
  const link = useMemo(() => buildShareLink(list.slug), [list.slug])
  return (
    <div className="flex flex-col items-center gap-6 px-4 py-6 lg:py-10 print:block print:p-0">
      <PrintToolbar list={list} />
      <div className="flex w-full justify-start overflow-x-auto pb-4 md:justify-center print:block print:overflow-visible print:p-0">
        <div className={SHEET_CLASS_NAME}>
          {CARD_SLOTS.map((slot) => (
            <div
              key={slot}
              aria-hidden={slot > 0 ? true : undefined}
              className="flex items-center justify-center rounded-[6px] border border-dashed border-rule"
            >
              <QrCard
                listTitle={list.title}
                occasionSlug={occasionSlug}
                link={link}
                className=""
                qrCodeRef={null}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface PrintToolbarProps {
  list: EditorList
}

function PrintToolbar({ list }: PrintToolbarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <header className="flex w-full max-w-[620px] flex-col gap-4 print:hidden">
      <Link
        href={buildListPath(list.id)}
        className="inline-flex h-9 w-fit items-center gap-1.5 rounded-pill bg-raised pr-3.5 pl-2 text-[15px] font-bold text-ink shadow-card transition-press outline-none hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <ChevronLeftIcon className="size-[18px]" />
        {t('share.print.back')}
      </Link>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-m">{t('share.print.heading')}</h1>
          <p className="text-small text-muted-foreground">{t('share.print.hint')}</p>
        </div>
        <Button
          className="max-lg:w-full"
          onClick={() => {
            window.print()
          }}
        >
          {t('share.print.print')}
        </Button>
      </div>
      {isListPublic(list.visibility) ? null : (
        <Callout
          tone={CalloutTones.WARNING}
          title={t('share.print.private_title')}
          kicker={null}
          icon={LockIcon}
          action={null}
          onDismiss={null}
        >
          {t('share.print.private_body')}
        </Callout>
      )}
    </header>
  )
}

function PrintSheetSkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex flex-col items-center gap-6 px-4 py-6 lg:py-10">
      <span className="sr-only">{t('share.print.loading')}</span>
      <Skeleton className="h-24 w-full max-w-[620px] rounded-card" />
      <Skeleton className="aspect-[210/297] w-full max-w-[620px] rounded-[6px]" />
    </div>
  )
}
