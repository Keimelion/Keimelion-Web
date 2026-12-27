import Link from 'next/link'
import { PlusIcon } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'

interface NewListTileProps {
  label: string
  hint: string
}

export function NewListTile({ label, hint }: NewListTileProps): React.JSX.Element {
  return (
    <li className="flex alone-in-row:col-span-full alone-in-row:*:flex-row alone-in-row:*:justify-start alone-in-row:*:gap-3.5 alone-in-row:*:px-5 alone-in-row:*:py-4">
      <Link
        href={AppPaths.NEW_LIST}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-rule bg-raised p-6 text-center font-bold text-brand transition-press hover:bg-sunken focus-ring"
      >
        <PlusIcon className="size-[26px]" />
        <span>{label}</span>{' '}
        <span className="text-small font-medium text-muted-foreground max-[760px]:hidden">
          {hint}
        </span>
      </Link>
    </li>
  )
}
