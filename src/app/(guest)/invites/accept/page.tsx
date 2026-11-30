import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AcceptInvitePanel } from '@/features/invites/components/accept-invite-panel'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('invites.accept.title') }
}

export default async function AcceptInvitePage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const isSignedIn = await hasServerSession()
  return (
    <section className="mx-auto flex w-full max-w-[440px] flex-col gap-4 py-10 lg:py-16">
      <h1 className="text-display-m">{t('invites.accept.title')}</h1>
      <p className="text-body text-muted-foreground">{t('invites.accept.description')}</p>
      <AcceptInvitePanel isSignedIn={isSignedIn} />
    </section>
  )
}
