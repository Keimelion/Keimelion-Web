'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { KeyArt } from '@/features/auth/components/auth-art'
import { useExternalCallback } from '@/features/auth/hooks/use-external-callback'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ExternalCallbackScreenProps {
  provider: ExternalProvider
}

export function ExternalCallbackScreen({
  provider,
}: ExternalCallbackScreenProps): React.JSX.Element {
  const t = useTranslate()
  useExternalCallback(provider)
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.external.signing_in_kicker')}
      title={t('auth.external.signing_in_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.external.signing_in_description')}
      </p>
    </AuthShell>
  )
}
