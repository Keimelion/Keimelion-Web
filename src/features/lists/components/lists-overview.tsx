import { AppLink } from '@/components/shared/app-link'
import { ChevronRightIcon } from '@/components/icons'
import {
  InspirationLayouts,
  InspirationSection,
} from '@/features/home/components/inspiration-section'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'
import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import {
  FriendsListsSection,
  ReservationsSection,
} from '@/features/lists/components/lists-overview-sections'
import { MyLists } from '@/features/lists/components/my-lists'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ListsOverviewProps {
  dialog: React.ReactNode
}

export async function ListsOverview({ dialog }: ListsOverviewProps): Promise<React.JSX.Element> {
  const [t, inspiration] = await Promise.all([getServerTranslate(), loadHomeInspiration()])
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-10 lg:px-12 lg:pt-8">
      <ListsOverviewHeader />
      <div className="flex min-w-0 flex-col gap-10">
        <MyLists />
        <FriendsListsSection />
        <ReservationsSection />
        <InspirationSection
          inspiration={inspiration}
          isSignedIn
          layout={InspirationLayouts.GRID}
          title={t('home.inspiration.title')}
          kicker={t('home.inspiration.kicker')}
          action={
            <AppLink
              href={AppPaths.BROWSE}
              className="touch-target inline-flex shrink-0 items-center gap-1 rounded-sm text-[15px] font-bold text-brand underline-offset-4 outline-none hover:underline focus-ring"
            >
              {t('lists.overview.ideas_link')}
              <ChevronRightIcon aria-hidden="true" className="size-4" />
            </AppLink>
          }
        />
      </div>
      {dialog}
    </section>
  )
}
