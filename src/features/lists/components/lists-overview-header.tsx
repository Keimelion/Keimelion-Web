import { ListsGreeting } from '@/features/lists/components/lists-greeting'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function ListsOverviewHeader(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <header className="flex flex-col">
      <ListsGreeting />
      <h1 className="text-display-m lg:text-[44px] lg:leading-[48px]">
        {t('lists.overview.title')}
      </h1>
    </header>
  )
}
