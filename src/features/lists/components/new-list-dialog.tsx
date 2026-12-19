'use client'

import { useRouter } from 'next/navigation'
import { ListForm } from '@/features/lists/components/list-form'
import { ListFormModes } from '@/features/lists/list-form'
import { AppPaths, buildCreatedListPath } from '@/lib/app-paths'

interface NewListDialogProps {
  occasionTypeId: string | null
}

export function NewListDialog({ occasionTypeId }: NewListDialogProps): React.JSX.Element {
  const router = useRouter()
  return (
    <ListForm
      mode={{
        type: ListFormModes.CREATE,
        occasionTypeId,
        onCreated: (list) => {
          router.push(buildCreatedListPath(list.id))
        },
      }}
      onClose={() => {
        router.push(AppPaths.LISTS, { scroll: false })
      }}
    />
  )
}
