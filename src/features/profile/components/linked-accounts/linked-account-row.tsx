'use client'

import Image from 'next/image'
import { CheckIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { SecurityRow } from '@/features/profile/components/login-security'
import type { LinkableProvider } from '@/features/profile/profile-user'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

const LOGO_SIZE_PX = 20

interface LinkedAccountRowProps {
  linkable: LinkableProvider
  hasPassword: boolean
  isLeaving: boolean
  onLink: () => void
  onUnlink: () => void
}

export function LinkedAccountRow({
  linkable: { provider, isLinked },
  hasPassword,
  isLeaving,
  onLink,
  onUnlink,
}: LinkedAccountRowProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const { name, logoPath } = EXTERNAL_PROVIDER_DETAILS[provider]
  const needsPassword = isLinked && !hasPassword
  return (
    <SecurityRow
      icon={<Image src={logoPath} alt="" width={LOGO_SIZE_PX} height={LOGO_SIZE_PX} unoptimized />}
      label={name}
      value={isLinked ? <LinkedStatus /> : <NotLinkedStatus />}
      hint={needsPassword ? t('profile.linked_accounts.needs_password', { provider: name }) : null}
      action={
        needsPassword ? null : (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0"
            isLoading={isLeaving}
            onClick={isLinked ? onUnlink : onLink}
          >
            <span>
              {translateRich(
                isLinked ? 'profile.linked_accounts.unlink' : 'profile.linked_accounts.link',
                {
                  provider: name,
                  hidden: (chunks) => <span className="sr-only">{chunks}</span>,
                },
              )}
            </span>
          </Button>
        )
      }
    />
  )
}

function LinkedStatus(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="inline-flex items-center gap-1.5 font-bold text-success">
      <CheckIcon className="size-4 shrink-0" />
      {t('profile.linked_accounts.linked')}
    </span>
  )
}

function NotLinkedStatus(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="font-normal text-muted-foreground">
      {t('profile.linked_accounts.not_linked')}
    </span>
  )
}
