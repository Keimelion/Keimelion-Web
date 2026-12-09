import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import {
  PendingInvitationsSection,
  ReservationsSection,
} from '@/features/lists/components/lists-overview-sections'
import { MyLists } from '@/features/lists/components/my-lists'

interface ListsOverviewProps {
  dialog: React.ReactNode
}

export function ListsOverview({ dialog }: ListsOverviewProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <ListsOverviewHeader />
      <div className="flex min-w-0 flex-col gap-10 lg:gap-12">
        <PendingInvitationsSection />
        <MyLists />
        <ReservationsSection />
      </div>
      {dialog}
    </section>
  )
}
