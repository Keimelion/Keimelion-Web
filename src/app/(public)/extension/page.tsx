import type { Metadata } from 'next'
import { PlaceholderPage } from '@/components/shared/placeholder-page'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('common.extension_page.title') }
}

export default function ExtensionPage(): React.JSX.Element {
  return (
    <PlaceholderPage
      titleId="common.extension_page.title"
      descriptionId="common.placeholder.coming_soon"
    />
  )
}
