import { ListsStage } from '@/features/lists/components/lists-stage'
import { getSeason } from '@/features/lists/season'

interface ListsOverviewLayoutProps {
  children: React.ReactNode
}

export default function ListsOverviewLayout({
  children,
}: ListsOverviewLayoutProps): React.JSX.Element {
  return (
    <>
      <ListsStage serverSeason={getSeason(new Date())} />
      {children}
    </>
  )
}
