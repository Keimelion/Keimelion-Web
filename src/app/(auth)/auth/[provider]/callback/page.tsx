import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { OauthCallbackScreen } from '@/features/auth/components/oauth-callback-screen'
import { parseOauthProvider } from '@/features/auth/oauth-providers'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface OauthCallbackPageProps {
  params: Promise<{ provider: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.login.title') }
}

export default async function OauthCallbackPage({
  params,
}: OauthCallbackPageProps): Promise<React.JSX.Element> {
  const provider = parseOauthProvider((await params).provider)
  if (provider === null) notFound()
  return <OauthCallbackScreen provider={provider} />
}
