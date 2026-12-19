import { AffiliateNote } from '@/components/shared/site-footer'

export function MobileAffiliateNote(): React.JSX.Element {
  return (
    <p className="mx-auto mt-10 max-w-form text-center text-[13px] leading-5 text-muted-foreground lg:hidden">
      <AffiliateNote />
    </p>
  )
}
