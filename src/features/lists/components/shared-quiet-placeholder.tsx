import { OccasionIcon } from '@/components/shared/occasion-icon'
import { InvitationFrame } from '@/features/collaboration/components/invitation-tile'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import { OccasionShapes } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const PAPER_CLASS_NAMES = OCCASION_PAPER_CLASS_NAMES[OccasionPapers.ROSE]

export function SharedQuietPlaceholder(): React.JSX.Element {
  const t = useTranslate()
  return (
    <li className="quiet-hatch flex items-center gap-3 rounded-[18px] border-2 border-rule px-3.5 py-3 lg:col-span-3 lg:gap-6 lg:rounded-[24px] lg:px-[26px] lg:py-[18px]">
      <QuietInvitation />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-display text-base leading-5 font-extrabold tracking-[-0.035em] lg:text-xl">
          {t('lists.overview.shared_quiet_title')}
        </p>
        <p className="text-[13px] leading-[18px] text-muted-foreground lg:text-[15px] lg:leading-[22px]">
          {t('lists.overview.shared_quiet_body')}
        </p>
      </div>
    </li>
  )
}

function QuietInvitation(): React.JSX.Element {
  return (
    <div aria-hidden="true" className="relative shrink-0 lg:h-24 lg:w-[150px]">
      <span
        className={cn(
          'absolute top-2 right-0 bottom-0 left-2.5 hidden rotate-4 rounded-[12px] opacity-55 lg:block',
          PAPER_CLASS_NAMES.paper,
        )}
      />
      <div className="relative h-[38px] w-[54px] -rotate-4 rounded-[10px] bg-raised lg:h-[86px] lg:w-[138px] lg:-rotate-3">
        <InvitationFrame paper={OccasionPapers.ROSE} className="items-center justify-center gap-1">
          <OccasionIcon
            shape={OccasionShapes.CLOUD}
            className={cn('size-3.5 lg:size-[18px]', PAPER_CLASS_NAMES.tint)}
          />
          <span className="hidden h-1.5 w-[70px] rounded-pill bg-brand-soft lg:block" />
          <span className="h-1 w-6 rounded-pill bg-brand-soft lg:h-1.5 lg:w-[46px]" />
        </InvitationFrame>
      </div>
    </div>
  )
}
