import { buildManageReservationPath } from '@/lib/app-paths'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

export function buildManageReservationUrl(reservationId: string, token: string): string {
  const origin = WEB_APP_URL === '' ? window.location.origin : WEB_APP_URL
  return new URL(buildManageReservationPath(reservationId, token), origin).href
}
