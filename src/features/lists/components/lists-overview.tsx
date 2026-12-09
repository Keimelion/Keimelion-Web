import { ListsOverviewAside } from '@/features/lists/components/lists-overview-aside'
import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import { MyLists } from '@/features/lists/components/my-lists'

interface ListsOverviewProps {
  dialog: React.ReactNode
}

export function ListsOverview({ dialog }: ListsOverviewProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <ListsOverviewHeader />
      <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <MyLists />
        <ListsOverviewAside />
      </div>
      {dialog}
    </section>
  )
}
