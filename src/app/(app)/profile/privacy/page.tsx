import type { Metadata } from 'next'
import { PlaceholderPage } from '@/components/shared/placeholder-page'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.privacy') }
}

export default function PrivacyPage(): React.JSX.Element {
  return (
    <PlaceholderPage
      titleId="profile.sections.privacy"
      descriptionId="common.placeholder.coming_soon"
    />
  )
}
