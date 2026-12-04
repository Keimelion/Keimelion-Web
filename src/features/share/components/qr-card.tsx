'use client'

import { PaperEdge } from '@/components/shared/paper-edge'
import { QrCode } from '@/features/share/components/qr-code'
import type { ShareLink } from '@/features/share/share'
import { getOccasionKickerId } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const LIGHT_SCOPE_CLASS_NAME = 'light'

interface QrCardProps {
  listTitle: string
  occasionSlug: string | null
  link: ShareLink
  className: string
  qrCodeRef: React.Ref<SVGSVGElement> | null
}

export function QrCard({
  listTitle,
  occasionSlug,
  link,
  className,
  qrCodeRef,
}: QrCardProps): React.JSX.Element {
  const t = useTranslate()
  const paper = getOccasionPaper(occasionSlug)
  return (
    <figure
      className={cn(
        LIGHT_SCOPE_CLASS_NAME,
        'relative flex w-60 flex-col items-center gap-2.5 overflow-hidden rounded-[24px] bg-raised px-[22px] pt-[22px] pb-10 text-ink shadow-float',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-0 h-[100px]',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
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
          className="size-[136px]"
        />
      </span>
      <figcaption className="relative flex flex-col items-center text-center text-[10px] leading-[14px] text-muted-foreground">
        {t('share.qr.scan')}
        <span className="font-mono font-medium break-all text-ink">{link.shortLabel}</span>
      </figcaption>
      <PaperEdge occasionSlug={occasionSlug} />
    </figure>
  )
}
