import Link from 'next/link'
import { PlusIcon } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'
import { cn } from '@/lib/utils'

interface NewListTileProps {
  label: string
  className: string | null
}

export function NewListTile({ label, className }: NewListTileProps): React.JSX.Element {
  return (
    <li className={cn('flex', className)}>
      <Link
        href={AppPaths.NEW_LIST}
        className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-rule-strong font-bold text-brand transition-press hover:bg-raised focus-ring"
      >
        <PlusIcon className="size-6" />
        {label}
      </Link>
    </li>
  )
}
