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
        className="group/tile flex w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-rule bg-raised p-6 text-center font-bold text-brand transition-[translate,box-shadow,background-color,border-color,color] duration-300 ease-soft-out hover:border-brand hover:bg-brand-soft hover:text-on-brand-soft hover:shadow-float focus-ring motion-safe:hover:-translate-y-1.5"
      >
        <span className="-m-2 flex size-[42px] shrink-0 items-center justify-center rounded-pill transition-[rotate,background-color,color] duration-300 ease-spring group-hover/tile:bg-brand group-hover/tile:text-on-brand motion-safe:group-hover/tile:rotate-90">
          <PlusIcon className="size-[26px]" />
        </span>
        <span>{label}</span>{' '}
        <span className="text-small font-medium text-muted-foreground transition-colors duration-300 group-hover/tile:text-on-brand-soft max-[760px]:hidden">
          {hint}
        </span>
      </Link>
    </li>
  )
}
