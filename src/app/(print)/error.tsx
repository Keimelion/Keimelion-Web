'use client'

import { RouteErrorState } from '@/components/shared/error-state'

interface PrintErrorPageProps {
  error: Error & { digest?: string }
  retry: () => void
}

export default function PrintErrorPage({ error, retry }: PrintErrorPageProps): React.JSX.Element {
  return (
    <div className="px-4">
      <RouteErrorState error={error} retry={retry} />
    </div>
  )
}
