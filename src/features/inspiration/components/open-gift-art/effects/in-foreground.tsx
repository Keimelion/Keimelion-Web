import { useContext } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ForegroundContext } from './foreground-context'

interface InForegroundProps {
  children: ReactNode
}

export function InForeground({ children }: InForegroundProps): React.JSX.Element | null {
  const foreground = useContext(ForegroundContext)
  if (!foreground?.layer) return null
  return <>{createPortal(<g transform={foreground.slot}>{children}</g>, foreground.layer)}</>
}
