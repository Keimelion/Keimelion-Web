import type { LineIconProps } from '@/components/icons'
import { PrivacyCardLayouts } from '@/features/privacy/privacy-card-layouts'
import type { PrivacyCardLayout } from '@/features/privacy/privacy-card-layouts'
import { cn } from '@/lib/utils'

interface PrivacyActionCardProps {
  layout: PrivacyCardLayout
  isDanger: boolean
  icon: React.ComponentType<LineIconProps>
  title: string
  description: string
  action: React.ReactNode
}

export function PrivacyActionCard({
  layout,
  isDanger,
  icon: Icon,
  title,
  description,
  action,
}: PrivacyActionCardProps): React.JSX.Element {
  const isPage = layout === PrivacyCardLayouts.PAGE
  const Heading = isPage ? 'h2' : 'h3'
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 p-[18px]',
        isPage ? 'rounded-card bg-raised' : 'items-start gap-2 rounded-[18px]',
        !isPage && !isDanger && 'bg-surface',
        isDanger && 'shadow-[inset_0_0_0_1.5px] shadow-danger/30',
      )}
    >
      <Heading
        className={cn(
          'flex items-center gap-2.5',
          isPage ? 'text-[20px] leading-6' : 'gap-2 font-sans text-body font-bold tracking-normal',
          isDanger && 'text-danger',
        )}
      >
        <Icon className={isPage ? 'size-[22px]' : 'size-[18px]'} />
        {title}
      </Heading>
      <p className={cn('text-small text-muted-foreground', !isPage && 'grow')}>{description}</p>
      {action}
    </div>
  )
}
