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
    <div className="flex min-w-0 flex-col gap-8 pb-6 min-[761px]:gap-14 lg:px-12">
      <MyLists />
      <FriendsListsSection />
      <ReservationsSection />
      {dialog}
    </div>
  )
}
