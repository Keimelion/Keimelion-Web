import Link from 'next/link'
import { useId } from 'react'
import { ChevronRightIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { cn } from '@/lib/utils'

const ROW_CLASS_NAME =
  'flex min-h-16 w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left transition-press outline-none hover:bg-sunken/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus'

interface ProfileGroupProps {
  title: string
  children: React.ReactNode
}

export function ProfileGroup({ title, children }: ProfileGroupProps): React.JSX.Element {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h2
        id={titleId}
        className="px-1 font-mono text-label font-medium tracking-[0.1em] text-muted-foreground uppercase"
      >
        {title}
      </h2>
      <ul className="overflow-hidden rounded-[20px] bg-raised">{children}</ul>
    </section>
  )
}

interface ProfileRowContentProps {
  icon: React.ComponentType<LineIconProps>
  label: string
  detail: React.ReactNode
  trailing: React.ReactNode
  isDanger: boolean
}

interface ProfileLinkRowProps extends ProfileRowContentProps {
  href: string
}

export function ProfileLinkRow({ href, ...content }: ProfileLinkRowProps): React.JSX.Element {
  return (
    <ProfileRowItem>
      <Link href={href} className={ROW_CLASS_NAME}>
        <ProfileRowContent {...content} />
      </Link>
    </ProfileRowItem>
  )
}

interface ProfileButtonRowProps extends ProfileRowContentProps {
  onClick: () => void
}

export function ProfileButtonRow({
  onClick,
  ...content
}: ProfileButtonRowProps): React.JSX.Element {
  return (
    <ProfileRowItem>
      <button type="button" onClick={onClick} className={ROW_CLASS_NAME}>
        <ProfileRowContent {...content} />
      </button>
    </ProfileRowItem>
  )
}

interface ProfileRowItemProps {
  children: React.ReactNode
}

function ProfileRowItem({ children }: ProfileRowItemProps): React.JSX.Element {
  return (
    <li className="relative not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-[66px] not-first:before:h-px not-first:before:bg-surface">
      {children}
    </li>
  )
}

function ProfileRowContent({
  icon: Icon,
  label,
  detail,
  trailing,
  isDanger,
}: ProfileRowContentProps): React.JSX.Element {
  return (
    <>
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          isDanger ? 'bg-brand-soft text-danger' : 'bg-surface text-ink',
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('text-[15px] font-bold', isDanger ? 'text-danger' : 'text-ink')}>
          {label}
        </span>
        {detail === null ? null : (
          <span className="text-[13px] text-muted-foreground empty:hidden">{detail}</span>
        )}
      </span>
      {trailing === null ? null : <span className="text-sm text-muted-foreground">{trailing}</span>}
      <ChevronRightIcon className="size-4 shrink-0 text-rule-strong" />
    </>
  )
}
