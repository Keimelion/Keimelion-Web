import { cn } from '@/lib/utils'
import { HomeSectionTitle } from './home-section-title'

export const HomeArtSides = {
  LEFT: 'left',
  RIGHT: 'right',
} as const

export type HomeArtSide = (typeof HomeArtSides)[keyof typeof HomeArtSides]

interface HomeFeatureSectionProps {
  titleId: string
  kicker: string
  title: string
  text: string
  art: React.ReactNode
  artSide: HomeArtSide
  isRaised: boolean
}

export function HomeFeatureSection({
  titleId,
  kicker,
  title,
  text,
  art,
  artSide,
  isRaised,
}: HomeFeatureSectionProps): React.JSX.Element {
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-8 py-14 lg:items-center lg:gap-14 lg:py-24',
        artSide === HomeArtSides.LEFT ? 'lg:flex-row' : 'lg:flex-row-reverse',
        isRaised && 'bg-raised shadow-[0_0_0_100vmax_var(--raised)] [clip-path:inset(0_-100vmax)]',
      )}
    >
      <div className="min-w-0 lg:flex-[1_1_460px]">{art}</div>
      <div className="flex min-w-0 flex-col gap-5 lg:flex-[1_1_420px]">
        <HomeSectionTitle id={titleId} kicker={kicker} title={title} />
        <p className="max-w-[460px] text-base leading-[1.6] text-pretty text-muted-foreground lg:text-lg">
          {text}
        </p>
      </div>
    </section>
  )
}
