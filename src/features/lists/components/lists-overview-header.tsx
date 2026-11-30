import Link from 'next/link'
import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function ListsOverviewHeader(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="text-display-m lg:text-[44px] lg:leading-[48px]">
        {t('lists.overview.title')}
      </h1>
      <Button asChild size="sm" className="lg:hidden">
        <Link href={AppPaths.NEW_LIST}>
          <PlusIcon />
          {t('common.nav.new_list')}
        </Link>
      </Button>
    </header>
  )
}
