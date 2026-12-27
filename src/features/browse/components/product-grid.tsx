export const PRODUCT_GRID_CLASS_NAME = 'grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-[18px]'

interface ProductGridProps {
  label: string
  children: React.ReactNode
}

export function ProductGrid({ label, children }: ProductGridProps): React.JSX.Element {
  return (
    <ul aria-label={label} className={`product-grid ${PRODUCT_GRID_CLASS_NAME}`}>
      {children}
    </ul>
  )
}
