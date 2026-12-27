import { cn } from '@/lib/utils'

interface FilterBarProps {
  className?: string | undefined
  ref?: React.Ref<HTMLDivElement>
  children: React.ReactNode
}

export function FilterBar({ className, ref, children }: FilterBarProps): React.JSX.Element {
  return (
    <div
      ref={ref}
      className={cn(
        'relative -mt-3 flex min-w-0 flex-col gap-2 rounded-[22px] bg-raised p-2 shadow-float lg:-mt-[34px] lg:rounded-[30px] xl:p-1.5 dark:shadow-[0_0_0_1px_var(--rule)]',
        className,
      )}
    >
      {children}
    </div>
  )
}
