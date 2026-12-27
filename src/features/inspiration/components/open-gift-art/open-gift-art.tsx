'use client'

import { useCallback, useEffect, useState } from 'react'
import { Confetti } from '@/components/shared/confetti'
import { useShouldReduceMotion } from '@/lib/motion'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { cn } from '@/lib/utils'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import type { GiftContents } from './round/pick-gift-contents'
import { FloatingConfetti } from './scene/floating-confetti'
import { GiftScene } from './scene/gift-scene'
import { GlassCoffee } from './scene/glass-coffee'

const ART_VIEW_BOX = '0 0 450 300'
const CLOSING_MS = 2700
const CONFETTI_COUNT = 40
const CONFETTI_FALL_PX = 340

interface OpenGiftArtProps {
  className: string
  contents?: GiftContents
  occasionSlug?: string | null
  stagePaper?: OccasionPaper | null
}

export function OpenGiftArt({
  className,
  contents,
  occasionSlug = null,
  stagePaper = null,
}: OpenGiftArtProps): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const shouldReduceMotion = useShouldReduceMotion()
  const [round, setRound] = useState(0)
  const [previousContents, setPreviousContents] = useState<GiftContents | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const [isRaining, setIsRaining] = useState(false)

  const celebrate = useCallback(
    (triedContents: GiftContents): void => {
      if (shouldReduceMotion) return
      setPreviousContents(triedContents)
      setIsClosing(true)
      setIsRaining(true)
    },
    [shouldReduceMotion],
  )

  const stopRain = useCallback((): void => {
    setIsRaining(false)
  }, [])

  useEffect(() => {
    if (!isClosing) return
    const timer = setTimeout(() => {
      setIsClosing(false)
      setRound((count) => count + 1)
    }, CLOSING_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [isClosing])

  return (
    <div aria-hidden="true" className={cn('relative', className)}>
      <svg viewBox={ART_VIEW_BOX} className="block h-auto w-full overflow-visible">
        {isHydrated ? (
          <GiftScene
            key={`${shouldReduceMotion ? 'opened' : 'opening'}-${occasionSlug ?? 'mixed'}-${String(round)}`}
            stagePaper={stagePaper}
            occasionSlug={occasionSlug}
            previousContents={previousContents}
            chosenContents={contents ?? null}
            isClosing={isClosing}
            onAllTried={celebrate}
            shouldReduceMotion={shouldReduceMotion}
          />
        ) : null}
        <GlassCoffee shouldReduceMotion={shouldReduceMotion} />
        <FloatingConfetti shouldReduceMotion={shouldReduceMotion} />
      </svg>
      {isRaining ? (
        <Confetti onDone={stopRain} pieceCount={CONFETTI_COUNT} fallDistancePx={CONFETTI_FALL_PX} />
      ) : null}
    </div>
  )
}
