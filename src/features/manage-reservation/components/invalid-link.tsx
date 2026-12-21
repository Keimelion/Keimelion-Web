'use client'

import { AppLink } from '@/components/shared/app-link'
import { BowIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ReservationOutcome } from '@/features/manage-reservation/components/reservation-outcome'
import { AppPaths, buildPublicListPath, buildReservationPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildLoginPath } from '@/lib/login-return-path'

interface InvalidLinkProps {
  reservationId: string
  listSlug: string | null
  canLogIn: boolean
  shouldTakeFocus: boolean
}

export function InvalidLink({
  reservationId,
  listSlug,
  canLogIn,
  shouldTakeFocus,
}: InvalidLinkProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ReservationOutcome
      art={<InvalidLinkArt />}
      kicker={null}
      title={t('manage_reservation.invalid.title')}
      description={t('manage_reservation.invalid.description')}
      shouldTakeFocus={shouldTakeFocus}
    >
      {canLogIn ? (
        <Button asChild className="w-full">
          <AppLink href={buildLoginPath(buildReservationPath(reservationId))}>
            {t('manage_reservation.invalid.log_in')}
          </AppLink>
        </Button>
      ) : null}
      <Button asChild variant={canLogIn ? 'ghost' : 'primary'} className="w-full">
        {listSlug === null ? (
          <AppLink href={AppPaths.HOME}>{t('manage_reservation.invalid.go_home')}</AppLink>
        ) : (
          <AppLink href={buildPublicListPath(listSlug)}>
            {t('manage_reservation.invalid.see_list')}
          </AppLink>
        )}
      </Button>
    </ReservationOutcome>
  )
}

function InvalidLinkArt(): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className="mb-1 flex size-[90px] items-center justify-center rounded-pill bg-paper-rose text-brand"
    >
      <BowIcon className="size-12" />
    </span>
  )
}
