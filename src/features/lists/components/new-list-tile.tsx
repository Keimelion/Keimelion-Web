import Link from 'next/link'
import { PlusIcon } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'

interface NewListTileProps {
  label: string
}

export function NewListTile({ label }: NewListTileProps): React.JSX.Element {
  return (
    <li className="hidden lg:flex">
      <Link
        href={AppPaths.NEW_LIST}
        className="flex min-h-[198px] w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-rule-strong font-bold text-brand transition-press hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <PlusIcon className="size-6" />
        {label}
      </Link>
    </li>
  )
}
