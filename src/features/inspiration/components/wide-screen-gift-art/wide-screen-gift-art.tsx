'use client'

import dynamic from 'next/dynamic'
import { useMediaQuery } from '@/lib/use-media-query'

const WIDE_SCREEN_MEDIA_QUERY = '(min-width: 80rem)'

const OpenGiftArt = dynamic(
  async () => (await import('@/features/inspiration/components/open-gift-art')).OpenGiftArt,
  { ssr: false },
)

export function WideScreenGiftArt(): React.JSX.Element {
  const isWideScreen = useMediaQuery(WIDE_SCREEN_MEDIA_QUERY)
  return (
    <div className="hidden aspect-[3/2] w-[450px] shrink-0 xl:block">
      {isWideScreen ? <OpenGiftArt className="w-full" /> : null}
    </div>
  )
}
