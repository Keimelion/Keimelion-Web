'use client'

import { RouteErrorState } from '@/components/shared/error-state'

interface AuthErrorPageProps {
  error: Error & { digest?: string }
  retry: () => void
}

export default function AuthErrorPage({ error, retry }: AuthErrorPageProps): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col px-4">
      <RouteErrorState error={error} retry={retry} />
    </div>
  )
}
