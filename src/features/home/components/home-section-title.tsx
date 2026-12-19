import { cn } from '@/lib/utils'

interface HomeSectionTitleProps {
  id: string
  kicker: string
  title: string
  className?: string | undefined
  kickerClassName?: string | undefined
}

export function HomeSectionTitle({
  id,
  kicker,
  title,
  className,
  kickerClassName,
}: HomeSectionTitleProps): React.JSX.Element {
  return (
    <h2 id={id} className={cn('flex flex-col gap-0.5', className)}>
      <span
        className={cn(
          'font-hand text-[length:clamp(24px,3vw,34px)] leading-[1.1] font-semibold tracking-normal text-hand',
          kickerClassName,
        )}
      >
        {kicker}
      </span>
      <span className="text-[length:clamp(32px,4.6vw,60px)] leading-none tracking-[-0.04em] wrap-break-word">
        {title}
      </span>
    </h2>
  )
}
