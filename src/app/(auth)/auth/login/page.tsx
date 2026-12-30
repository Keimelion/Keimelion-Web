import type { Metadata } from 'next'
import { LoginScreen } from '@/features/auth/components/login-screen'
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

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.login.title') }
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps): Promise<React.JSX.Element> {
  const rawReturnPath = readSearchParam(await searchParams, LOGIN_RETURN_PARAM)
  return (
    <LoginScreen
      returnPath={resolveRequestedReturnPath(rawReturnPath)}
      signupHref={buildAuthPathKeepingReturn(AppPaths.SIGNUP, rawReturnPath)}
      legalDocuments={{
        terms: <LegalDocument page={LegalPages.TERMS} />,
        privacy: <LegalDocument page={LegalPages.PRIVACY} />,
      }}
      offeredProviders={listOfferedProviders()}
    />
  )
}
