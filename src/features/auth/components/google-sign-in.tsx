'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { useGoogleSignIn } from '@/features/auth/hooks/use-google-sign-in'
import { useTranslate } from '@/lib/i18n/use-translate'

const GOOGLE_LOGO_PATH = '/google-logo.png'
const LOGO_SIZE_PX = 20

interface GoogleSignInProps {
  clientId: string
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
}

export function GoogleSignIn({
  clientId,
  returnPath,
  legalDocuments,
}: GoogleSignInProps): React.JSX.Element {
  const t = useTranslate()
  const { isLeaving, continueWithGoogle } = useGoogleSignIn(clientId, returnPath)
  return (
    <div className="flex flex-col gap-3.5">
      <Button
        variant="ghost"
        className="w-full bg-google-button text-on-google-button shadow-[inset_0_0_0_1px_var(--google-button-rule)] hover:bg-[color-mix(in_srgb,var(--on-google-button)_8%,var(--google-button))]"
        isLoading={isLeaving}
        onClick={continueWithGoogle}
      >
        {isLeaving ? null : (
          <Image
            src={GOOGLE_LOGO_PATH}
            alt=""
            width={LOGO_SIZE_PX}
            height={LOGO_SIZE_PX}
            unoptimized
          />
        )}
        {t('auth.google.continue')}
      </Button>
      <SignupTerms messageId="auth.google.terms" legalDocuments={legalDocuments} />
      <p className="flex items-center gap-3 text-small text-muted-foreground before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
        {t('auth.google.or_with_email')}
      </p>
    </div>
  )
}
