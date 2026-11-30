import { useId } from 'react'
import { Card } from '@/components/ui/card'

interface ProfileSectionCardProps {
  id: string
  title: string
  kicker: string | null
  children: React.ReactNode
}

export function ProfileSectionCard({
  id,
  title,
  kicker,
  children,
}: ProfileSectionCardProps): React.JSX.Element {
  const titleId = useId()
  return (
    <section id={id} aria-labelledby={titleId} className="scroll-mt-6">
      <Card className="flex flex-col gap-4 px-7 py-[26px]">
        <div className="flex flex-wrap items-baseline gap-x-2.5">
          <h2 id={titleId} className="text-[26px] leading-[30px]">
            {title}
          </h2>
          {kicker === null ? null : (
            <p className="font-hand text-[22px] leading-[26px] font-semibold text-hand">{kicker}</p>
          )}
        </div>
        {children}
      </Card>
    </section>
  )
}
