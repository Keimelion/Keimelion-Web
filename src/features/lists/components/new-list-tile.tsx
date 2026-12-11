import Link from 'next/link'
import { PlusIcon } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'
import { cn } from '@/lib/utils'

interface NewListTileProps {
  label: string
  hint: string
  className: string | null
}

export function NewListTile({ label, hint, className }: NewListTileProps): React.JSX.Element {
  return (
    <li className={cn('flex', className)}>
      <Link
        href={AppPaths.NEW_LIST}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-rule-strong p-6 text-center font-bold text-brand transition-press hover:bg-raised focus-ring"
      >
        <PlusIcon className="size-[26px]" />
        <span>{label}</span>{' '}
        <span className="text-small font-medium text-muted-foreground">{hint}</span>
      </Link>
    </li>
  )
}
