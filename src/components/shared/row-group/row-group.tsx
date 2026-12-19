import { useId } from 'react'

interface RowGroupProps {
  title: string | null
  children: React.ReactNode
}

export function RowGroup({ title, children }: RowGroupProps): React.JSX.Element {
  const titleId = useId()
  const rows = <ul className="overflow-hidden rounded-[20px] bg-raised">{children}</ul>
  if (title === null) return rows
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h2
        id={titleId}
        className="px-1 font-mono text-label font-medium tracking-[0.1em] text-muted-foreground uppercase"
      >
        {title}
      </h2>
      {rows}
    </section>
  )
}
