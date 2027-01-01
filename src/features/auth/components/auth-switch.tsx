import Link from 'next/link'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'

interface AuthSwitchProps {
  question: string
  href: string
  linkLabel: string
}

export function AuthSwitch({ question, href, linkLabel }: AuthSwitchProps): React.JSX.Element {
  return (
    <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-[15px]">
      {question}{' '}
      <Link href={href} className={STANDALONE_AUTH_LINK_CLASS_NAME}>
        {linkLabel}
      </Link>
    </p>
  )
}
