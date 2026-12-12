import { RowContent, RowIndicators } from './row-content'
import type { RowContentProps } from './row-content'
import { RowItem } from './row-item'
import { ROW_CLASS_NAME } from './row-styles'

interface ButtonRowProps extends RowContentProps {
  onClick: () => void
}

export function ButtonRow({ onClick, ...content }: ButtonRowProps): React.JSX.Element {
  return (
    <RowItem>
      <button type="button" onClick={onClick} className={ROW_CLASS_NAME}>
        <RowContent {...content} indicator={RowIndicators.OPEN_HERE} />
      </button>
    </RowItem>
  )
}
