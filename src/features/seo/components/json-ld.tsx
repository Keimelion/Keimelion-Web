import { serializeStructuredData } from '@/features/seo/structured-data'
import type { StructuredData } from '@/features/seo/structured-data'

interface JsonLdProps {
  data: StructuredData
}

export function JsonLd({ data }: JsonLdProps): React.JSX.Element {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }}
    />
  )
}
