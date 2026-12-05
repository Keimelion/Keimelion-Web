'use client'

import { MailIcon } from '@/components/icons'
import { LinkRow } from '@/components/shared/row-group'
import { useMyInvitesCount } from '@/features/collaboration/hooks/use-my-invites-count'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface InvitationsRowProps {
  isEmailVerified: boolean
}

export function InvitationsRow({ isEmailVerified }: InvitationsRowProps): React.JSX.Element {
  const t = useTranslate()
  const countQuery = useMyInvitesCount(isEmailVerified)
  const count = countQuery.data ?? null
  return (
    <LinkRow
      href={AppPaths.PROFILE_INVITATIONS}
      icon={MailIcon}
      label={t('profile.sections.invitations')}
      detail={count === null ? null : t('collaboration.invitations.count', { count })}
      trailing={count === null || count === 0 ? null : <PendingCountBadge count={count} />}
      isDanger={false}
    />
  )
}

interface PendingCountBadgeProps {
  count: number
}

function PendingCountBadge({ count }: PendingCountBadgeProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-pill bg-brand px-[7px] text-xs font-bold text-on-brand"
    >
      {count}
    </span>
  )
}
