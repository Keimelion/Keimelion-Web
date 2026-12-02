'use client'

import { useRouter } from 'next/navigation'
import { ListForm } from '@/features/lists/components/list-form'
import { ListFormModes } from '@/features/lists/list-form'
import { AppPaths, buildCreatedListPath } from '@/lib/app-paths'

export function NewListDialog(): React.JSX.Element {
  const router = useRouter()
  return (
    <ListForm
      mode={{
        type: ListFormModes.CREATE,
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
