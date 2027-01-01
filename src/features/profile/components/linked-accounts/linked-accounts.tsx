'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import { useLinkFailure } from '@/features/profile/hooks/use-link-failure'
import type { LinkableProvider } from '@/features/profile/profile-user'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { LinkFailureAlert } from './link-failure-alert'
import { LinkedAccountRow } from './linked-account-row'
import { UnlinkProviderDialog } from './unlink-provider-dialog'

interface LinkedAccountsProps {
  user: CurrentUserDetailParsed
  linkableProviders: LinkableProvider[]
  onSignInChanged: () => void
}

export function LinkedAccounts({
  user,
  linkableProviders,
  onSignInChanged,
}: LinkedAccountsProps): React.JSX.Element {
  const t = useTranslate()
  const failure = useLinkFailure(linkableProviders)
  const [unlinking, setUnlinking] = useState<ExternalProvider | null>(null)
  const { leavingFor, continueWithProvider } = useExternalSignIn({
    returnPath: null,
    startPath: AppPaths.PROFILE,
    linkingUserId: user.id,
  })
  const link = ({ offer }: LinkableProvider): void => {
    if (offer !== null) continueWithProvider(offer)
  }
  return (
    <div className="flex flex-col">
      <p className="text-sm text-muted-foreground max-lg:hidden lg:-mt-3">
        {t('profile.linked_accounts.description')}
      </p>
      {failure === null ? null : (
        <LinkFailureAlert
          provider={failure.linkable.provider}
          isAccountInUse={failure.isAccountInUse}
          isLeaving={leavingFor === failure.linkable.provider}
          onRetry={() => {
            link(failure.linkable)
          }}
        />
      )}
      <ul className="flex flex-col">
        {linkableProviders.map((linkable) => (
          <LinkedAccountRow
            key={linkable.provider}
            linkable={linkable}
            hasPassword={user.hasPassword}
            isLeaving={leavingFor === linkable.provider}
            onLink={() => {
              link(linkable)
            }}
            onUnlink={() => {
              setUnlinking(linkable.provider)
            }}
          />
        ))}
      </ul>
      {linkableProviders.map(({ provider }) => (
        <UnlinkProviderDialog
          key={provider}
          provider={provider}
          email={user.email}
          open={unlinking === provider}
          onClose={() => {
            setUnlinking(null)
          }}
          onUnlinked={() => {
            setUnlinking(null)
            onSignInChanged()
          }}
        />
      ))}
    </div>
  )
}
