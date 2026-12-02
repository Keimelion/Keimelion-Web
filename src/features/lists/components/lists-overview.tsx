import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import { MyLists } from '@/features/lists/components/my-lists'

interface ListsOverviewProps {
  dialog: React.ReactNode
}

export function ListsOverview({ dialog }: ListsOverviewProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <ListsOverviewHeader />
      <MyLists />
      {dialog}
    </section>
  )
}
