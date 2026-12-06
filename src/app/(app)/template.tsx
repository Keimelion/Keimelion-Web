import { PageTransition } from '@/components/shared/page-transition'

export default function PageTemplate({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return <PageTransition>{children}</PageTransition>
}
