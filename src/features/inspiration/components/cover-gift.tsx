'use client'

import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface CoverGiftProps {
  coverPaper: OccasionPaper
  className: string
}

export function CoverGift({ coverPaper, className }: CoverGiftProps): React.JSX.Element {
  return (
    <WrappedGift
      paper={coverPaper === OccasionPapers.MUSTARD ? OccasionPapers.ROSE : OccasionPapers.MUSTARD}
      mode={WrappedGiftModes.STATIC}
      onDone={ignoreDone}
      className={className}
    />
  )
}

function ignoreDone(): void {
  return undefined
}
