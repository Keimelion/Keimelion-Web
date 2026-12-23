import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import {
  FriendsListsSection,
  ReservationsSection,
} from '@/features/lists/components/lists-overview-sections'
import { MyLists } from '@/features/lists/components/my-lists'

interface ListsOverviewProps {
  dialog: React.ReactNode
}

export function ListsOverview({ dialog }: ListsOverviewProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-10 lg:px-12 lg:pt-8">
      <ListsOverviewHeader />
      <div className="flex min-w-0 flex-col gap-10">
        <MyLists />
        <FriendsListsSection />
        <ReservationsSection />
      </div>
      {dialog}
    </section>
  )
}
