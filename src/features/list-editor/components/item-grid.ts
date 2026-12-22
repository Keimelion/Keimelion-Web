const SOLO_GRID_CLASS_NAME =
  'lg:grid-cols-[20px_56px_minmax(0,1fr)_84px_36px_110px] lg:gap-2.5 xl:grid-cols-[20px_56px_minmax(0,1fr)_120px_56px_120px] xl:gap-4'

const SHARED_GRID_CLASS_NAME =
  'lg:grid-cols-[20px_56px_minmax(0,1fr)_84px_36px_28px_110px] lg:gap-2.5 xl:grid-cols-[20px_56px_minmax(0,1fr)_120px_56px_40px_120px] xl:gap-4'

export function getItemGridClassName(hasAuthorColumn: boolean): string {
  return hasAuthorColumn ? SHARED_GRID_CLASS_NAME : SOLO_GRID_CLASS_NAME
}
