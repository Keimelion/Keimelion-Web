import { ChevronRightIcon } from '@/components/icons'
import { AppLink } from '@/components/shared/app-link'

interface TextLinkProps {
  href: string
  children: React.ReactNode
}

export function TextLink({ href, children }: TextLinkProps): React.JSX.Element {
  return (
    <AppLink
      href={href}
      className="touch-target inline-flex w-fit shrink-0 items-center gap-1 rounded-sm text-sm lg:text-[15px] font-bold text-brand underline-offset-4 outline-none hover:underline focus-ring"
    >
      {children}
      <ChevronRightIcon className="size-4" />
    </AppLink>
  )
}
