import { LIST_DESCRIPTION_CLASS_NAME } from '@/features/lists/list-description-styles'
import { cn } from '@/lib/utils'

interface ListDescriptionProps {
  description: string
  className?: string | undefined
}

export function ListDescription({
  description,
  className,
}: ListDescriptionProps): React.JSX.Element {
  return (
    <p className={cn(LIST_DESCRIPTION_CLASS_NAME, 'whitespace-pre-line wrap-anywhere', className)}>
      {description}
    </p>
  )
}
