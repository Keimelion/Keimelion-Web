import type { NextRequest, NextResponse } from 'next/server'
import { forwardPathLocale, redirectToLocalizedUrl } from '@/middlewares/localize-url'
import { requireSession } from '@/middlewares/require-session'

export function proxy(request: NextRequest): NextResponse {
  return requireSession(request) ?? redirectToLocalizedUrl(request) ?? forwardPathLocale(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
