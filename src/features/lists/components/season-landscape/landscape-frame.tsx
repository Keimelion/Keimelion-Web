'use client'

import { useTheme } from 'next-themes'
import { useLoadedLandscape } from '@/features/lists/components/season-landscape/use-loaded-landscape'
import type { LandscapeLoader } from '@/features/lists/components/season-landscape/use-loaded-landscape'
import { cn } from '@/lib/utils'

const DARK_THEME = 'dark'

interface LandscapeFrameProps<TProps> {
  day: LandscapeLoader<TProps>
  night: LandscapeLoader<TProps>
  drawingProps: TProps
  className?: string | undefined
}

export function LandscapeFrame<TProps extends object>({
  day,
  night,
  drawingProps,
  className,
}: LandscapeFrameProps<TProps>): React.JSX.Element {
  const { resolvedTheme } = useTheme()
  const Landscape = useLoadedLandscape(resolvedTheme === DARK_THEME ? night : day)
  return (
    <div
      aria-hidden="true"
      data-looping-illustration=""
      className={cn(
        'season-landscape absolute bottom-0 left-1/2 h-[456px] w-screen -translate-x-1/2 overflow-hidden',
        className,
      )}
    >
      {Landscape === null ? null : <Landscape {...drawingProps} />}
    </div>
  )
}
