import type { Metadata } from 'next'
import { SignupScreen } from '@/features/auth/components/signup-screen'
import { readExternalSignInFailure } from '@/features/auth/external-sign-in-failure'
import { listOfferedProviders } from '@/features/auth/offered-providers'
import { LegalDocument } from '@/features/legal/components/legal-document'
import { LegalPages } from '@/features/legal/legal-pages'
import { AppPaths, LOGIN_RETURN_PARAM } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import {
  buildAuthPathKeepingReturn,
  readSearchParam,
  resolveRequestedReturnPath,
} from '@/lib/login-return-path'

interface SignupPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.signup.title') }
}

export default async function SignupPage({
  searchParams,
}: SignupPageProps): Promise<React.JSX.Element> {
  const params = await searchParams
  const rawReturnPath = readSearchParam(params, LOGIN_RETURN_PARAM)
  const offeredProviders = listOfferedProviders()
  return (
    <SignupScreen
      loginHref={buildAuthPathKeepingReturn(AppPaths.LOGIN, rawReturnPath)}
      returnPath={resolveRequestedReturnPath(rawReturnPath)}
      legalDocuments={{
        terms: <LegalDocument page={LegalPages.TERMS} />,
        privacy: <LegalDocument page={LegalPages.PRIVACY} />,
      }}
      offeredProviders={offeredProviders}
      failure={readExternalSignInFailure(params, offeredProviders)}
    />
  )
}
