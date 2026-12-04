interface HomeSectionHeaderProps {
  titleId: string
  title: string
  kicker: string | null
  action: React.ReactNode
}

export function HomeSectionHeader({
  titleId,
  title,
  kicker,
  action,
}: HomeSectionHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 lg:gap-x-2.5">
        <h2 id={titleId} className="text-[22px] leading-7 lg:text-[28px] lg:leading-8">
          {title}
        </h2>
        {kicker === null ? null : (
          <p className="font-hand text-xl leading-none font-semibold text-hand lg:text-2xl">
            {kicker}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}
