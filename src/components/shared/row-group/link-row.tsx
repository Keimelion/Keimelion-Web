import Link from 'next/link'
import { RowContent } from './row-content'
import type { RowContentProps } from './row-content'
import { RowItem } from './row-item'
import { ROW_CLASS_NAME } from './row-styles'

interface LinkRowProps extends RowContentProps {
  href: string
}

export function LinkRow({ href, ...content }: LinkRowProps): React.JSX.Element {
  return (
    <RowItem>
      <Link href={href} className={ROW_CLASS_NAME}>
        <RowContent {...content} />
      </Link>
    </RowItem>
  )
}
