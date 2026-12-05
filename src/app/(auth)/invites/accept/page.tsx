import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AcceptInviteScreen } from '@/features/collaboration/components/accept-invite'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('invites.accept.title') }
}

export default async function AcceptInvitePage(): Promise<React.JSX.Element> {
  return <AcceptInviteScreen isSignedIn={await hasServerSession()} />
}
