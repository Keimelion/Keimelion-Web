import { cn } from '@/lib/utils'

interface FirstVisitCardProps extends React.ComponentPropsWithoutRef<'section'> {
  children: React.ReactNode
}

export function FirstVisitCard({
  className,
  children,
  ...sectionProps
}: FirstVisitCardProps): React.JSX.Element {
  return (
    <section
      className={cn(
        'relative -mt-9 rounded-[26px] bg-raised px-4 pt-5 pb-[22px] shadow-float min-[761px]:-mt-28 min-[761px]:rounded-[32px] min-[761px]:px-8 min-[761px]:pt-7 min-[761px]:pb-[30px]',
        className,
      )}
      {...sectionProps}
    >
      {children}
    </section>
  )
}
