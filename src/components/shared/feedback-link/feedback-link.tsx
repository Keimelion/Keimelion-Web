'use client'

import Link from 'next/link'
import { buildFeedbackPath, openFeedback } from '@/lib/feedback'
import type { FeedbackRequest } from '@/lib/feedback'

const MAIN_MOUSE_BUTTON = 0

interface FeedbackLinkProps {
  request: FeedbackRequest
  className: string
  children: React.ReactNode
}

export function FeedbackLink({
  request,
  className,
  children,
}: FeedbackLinkProps): React.JSX.Element {
  return (
    <Link
      href={buildFeedbackPath(request)}
      aria-haspopup="dialog"
      className={className}
      onClick={(event) => {
        if (isOpeningElsewhere(event)) return
        event.preventDefault()
        openFeedback(request)
      }}
    >
      {children}
    </Link>
  )
}

function isOpeningElsewhere(event: React.MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== MAIN_MOUSE_BUTTON ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
}
