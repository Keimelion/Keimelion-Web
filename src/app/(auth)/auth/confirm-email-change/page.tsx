import type { Metadata } from 'next'
import { ConfirmEmailChangeScreen } from '@/features/auth/components/confirm-email-change-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.confirm_email_change.title') }
}

export default function ConfirmEmailChangePage(): React.JSX.Element {
  return <ConfirmEmailChangeScreen />
}
