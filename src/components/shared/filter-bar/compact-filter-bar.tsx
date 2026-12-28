interface CompactFilterBarProps {
  children: React.ReactNode
}

export function CompactFilterBar({ children }: CompactFilterBarProps): React.JSX.Element {
  return (
    <div className="fixed inset-x-0 top-0 z-30 bg-surface pt-[env(safe-area-inset-top)] shadow-card lg:hidden">
      <div className="mx-auto flex min-w-0 items-center gap-2 px-4 py-1.5 md:max-w-tablet">
        {children}
      </div>
    </div>
  )
}
