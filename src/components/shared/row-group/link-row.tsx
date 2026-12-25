import { AppLink } from '@/components/shared/app-link'
import { RowContent, RowIndicators } from './row-content'
import type { RowContentProps } from './row-content'
import { RowItem } from './row-item'
import { ROW_CLASS_NAME } from './row-styles'

interface LinkRowProps extends RowContentProps {
  href: string
  isSubPage?: boolean
}

export function LinkRow({ href, isSubPage = false, ...content }: LinkRowProps): React.JSX.Element {
  return (
    <RowItem>
      <AppLink href={href} className={ROW_CLASS_NAME}>
        <RowContent
          {...content}
          indicator={isSubPage ? RowIndicators.OPEN_HERE : RowIndicators.GO_TO_PAGE}
        />
      </AppLink>
    </RowItem>
  )
}
