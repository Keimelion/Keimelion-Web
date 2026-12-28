'use client'

import { useTheme } from 'next-themes'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { cn } from '@/lib/utils'

const DARK_THEME = 'dark'

interface LandscapeFrameProps {
  day: React.ReactNode
  night: React.ReactNode
  className?: string | undefined
}

export function LandscapeFrame({ day, night, className }: LandscapeFrameProps): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const { resolvedTheme } = useTheme()
  const drawing = resolvedTheme === DARK_THEME ? night : day
  return (
    <div
      aria-hidden="true"
      data-looping-illustration=""
      className={cn(
        'season-landscape absolute bottom-0 left-1/2 h-[456px] w-screen -translate-x-1/2 overflow-hidden',
        className,
      )}
    >
      {isHydrated ? drawing : null}
    </div>
  )
}
