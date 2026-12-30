'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { useOauthSignIn } from '@/features/auth/hooks/use-oauth-sign-in'
import type { OauthClient } from '@/features/auth/oauth-clients'
import { OAUTH_PROVIDER_DETAILS } from '@/features/auth/oauth-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

const LOGO_SIZE_PX = 20

interface OauthSignInProps {
  clients: OauthClient[]
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
}

export function OauthSignIn({
  clients,
  returnPath,
  legalDocuments,
}: OauthSignInProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3.5">
      {clients.map((client) => (
        <OauthButton key={client.provider} client={client} returnPath={returnPath} />
      ))}
      <SignupTerms messageId="auth.oauth.terms" legalDocuments={legalDocuments} />
      <p className="flex items-center gap-3 text-small text-muted-foreground before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
        {t('auth.oauth.or_with_email')}
      </p>
    </div>
  )
}

interface OauthButtonProps {
  client: OauthClient
  returnPath: string | null
}

function OauthButton({ client, returnPath }: OauthButtonProps): React.JSX.Element {
  const t = useTranslate()
  const { isLeaving, continueWithProvider } = useOauthSignIn(client, returnPath)
  const { name, logoPath } = OAUTH_PROVIDER_DETAILS[client.provider]
  return (
    <Button
      variant="ghost"
      className="w-full bg-oauth-button text-on-oauth-button shadow-[inset_0_0_0_1px_var(--oauth-button-rule)] hover:bg-[color-mix(in_srgb,var(--on-oauth-button)_8%,var(--oauth-button))]"
      isLoading={isLeaving}
      onClick={continueWithProvider}
    >
      {isLeaving ? null : (
        <Image src={logoPath} alt="" width={LOGO_SIZE_PX} height={LOGO_SIZE_PX} unoptimized />
      )}
      {t('auth.oauth.continue', { provider: name })}
    </Button>
  )
}
