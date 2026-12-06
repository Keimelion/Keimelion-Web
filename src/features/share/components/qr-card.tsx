'use client'

import { PaperEdge } from '@/components/shared/paper-edge'
import { QrCode } from '@/features/share/components/qr-code'
import type { ShareLink } from '@/features/share/share'
import { getOccasionKickerId } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const LIGHT_SCOPE_CLASS_NAME = 'light'

export const QrCardAppearances = {
  PRINTED: 'printed',
  ON_SCREEN: 'on-screen',
} as const

export type QrCardAppearance = (typeof QrCardAppearances)[keyof typeof QrCardAppearances]

interface QrCardClassNames {
  card: string
  paper: string
  code: string
  caption: string
}

const APPEARANCE_CLASS_NAMES: Record<QrCardAppearance, QrCardClassNames> = {
  [QrCardAppearances.PRINTED]: {
    card: 'w-60 rounded-[24px] px-[22px] pt-[22px] pb-10 shadow-float',
    paper: 'top-0 h-[100px]',
    code: 'size-[136px]',
    caption: 'text-[10px] leading-[14px]',
  },
  [QrCardAppearances.ON_SCREEN]: {
    card: 'w-full rounded-card px-4 pt-6 pb-12',
    paper: 'inset-y-0',
    code: 'size-[220px] lg:size-[260px]',
    caption: 'text-small text-ink',
  },
}

interface QrCardProps {
  listTitle: string
  occasionSlug: string | null
  link: ShareLink
  appearance: QrCardAppearance
  qrCodeRef: React.Ref<SVGSVGElement> | null
}

export function QrCard({
  listTitle,
  occasionSlug,
  link,
  appearance,
  qrCodeRef,
}: QrCardProps): React.JSX.Element {
  const t = useTranslate()
  const paper = getOccasionPaper(occasionSlug)
  const classNames = APPEARANCE_CLASS_NAMES[appearance]
  return (
    <figure
      className={cn(
        LIGHT_SCOPE_CLASS_NAME,
        'relative flex flex-col items-center gap-2.5 overflow-hidden bg-raised text-ink',
        classNames.card,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
          classNames.paper,
        )}
      />
      <p className="relative font-hand text-xl leading-none text-hand-on-paper">
        {t(getOccasionKickerId(occasionSlug))}
      </p>
      <p className="relative text-center font-display text-[21px] leading-[1.05] font-extrabold tracking-[-0.035em] wrap-anywhere">
        {listTitle}
      </p>
      <span className="relative rounded-[18px] bg-raised p-1.5 shadow-[0_0_0_1px_var(--rule)]">
        <QrCode
          ref={qrCodeRef}
          value={link.url}
          label={t('share.qr.code_label', { link: link.shortLabel })}
          className={classNames.code}
        />
      </span>
      <figcaption
        className={cn(
          'relative flex flex-col items-center text-center text-muted-foreground',
          classNames.caption,
        )}
      >
        {t('share.qr.scan')}
        <span className="font-mono font-medium break-all text-ink">{link.shortLabel}</span>
      </figcaption>
      <PaperEdge occasionSlug={occasionSlug} />
    </figure>
  )
}
