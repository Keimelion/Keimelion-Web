'use client'

import dynamic from 'next/dynamic'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { useMediaQuery } from '@/lib/use-media-query'

const WIDE_SCREEN_MEDIA_QUERY = '(min-width: 80rem)'

const OpenGiftArt = dynamic(
  async () => (await import('@/features/inspiration/components/open-gift-art')).OpenGiftArt,
  { ssr: false },
)

interface WideScreenGiftArtProps {
  occasionSlug: string | null
  stagePaper: OccasionPaper
}

export function WideScreenGiftArt({
  occasionSlug,
  stagePaper,
}: WideScreenGiftArtProps): React.JSX.Element {
  const isWideScreen = useMediaQuery(WIDE_SCREEN_MEDIA_QUERY)
  return (
    <div className="hidden aspect-[3/2] w-[450px] shrink-0 xl:block">
      {isWideScreen ? (
        <OpenGiftArt className="w-full" occasionSlug={occasionSlug} stagePaper={stagePaper} />
      ) : null}
    </div>
  )
}
