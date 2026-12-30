import type { Metadata } from 'next'
import { GoogleCallbackScreen } from '@/features/auth/components/google-callback-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.login.title') }
}

export default function GoogleCallbackPage(): React.JSX.Element {
  return <GoogleCallbackScreen />
}
