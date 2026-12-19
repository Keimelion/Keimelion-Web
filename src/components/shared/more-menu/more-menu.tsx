'use client'

import { useRef } from 'react'
import type { LineIconProps } from '@/components/icons'
import { MoreIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export const MoreMenuTones = {
  DEFAULT: 'default',
  DANGER: 'danger',
  HIGHLIGHT: 'highlight',
} as const

export type MoreMenuTone = (typeof MoreMenuTones)[keyof typeof MoreMenuTones]

export interface MoreMenuItem {
  id: string
  label: string
  icon: React.ComponentType<LineIconProps> | null
  tone: MoreMenuTone
  onSelect: () => void
}

interface MoreMenuProps {
  label: string
  trigger: React.ReactElement | null
  items: readonly MoreMenuItem[]
  footerItem: MoreMenuItem | null
}

const TONE_CLASS_NAMES: Readonly<Record<MoreMenuTone, string>> = {
  [MoreMenuTones.DEFAULT]: 'text-ink focus:bg-sunken',
  [MoreMenuTones.DANGER]: 'text-danger focus:bg-sunken focus:text-danger',
  [MoreMenuTones.HIGHLIGHT]: 'font-semibold text-brand focus:bg-sunken focus:text-brand',
}

export function MoreMenu({ label, trigger, items, footerItem }: MoreMenuProps): React.JSX.Element {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const chosenItemRef = useRef<MoreMenuItem | null>(null)
  const chooseItem = (item: MoreMenuItem): void => {
    chosenItemRef.current = item
  }
  const runChosenItemFromTrigger = (event: Event): void => {
    const chosenItem = chosenItemRef.current
    chosenItemRef.current = null
    if (chosenItem === null) return
    event.preventDefault()
    triggerRef.current?.focus()
    chosenItem.onSelect()
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger ref={triggerRef} asChild>
        {trigger ?? (
          <Button variant="ghost" size="icon-sm">
            <MoreIcon />
            <span className="sr-only">{label}</span>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-56 rounded-field border-rule bg-raised p-1 shadow-float"
        onCloseAutoFocus={runChosenItemFromTrigger}
      >
        {items.map((item) => (
          <MoreMenuEntry key={item.id} item={item} onChoose={chooseItem} />
        ))}
        {footerItem === null ? null : (
          <>
            <DropdownMenuSeparator className="bg-rule" />
            <MoreMenuEntry item={footerItem} onChoose={chooseItem} />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface MoreMenuEntryProps {
  item: MoreMenuItem
  onChoose: (item: MoreMenuItem) => void
}

function MoreMenuEntry({ item, onChoose }: MoreMenuEntryProps): React.JSX.Element {
  const Icon = item.icon
  return (
    <DropdownMenuItem
      onSelect={() => {
        onChoose(item)
      }}
      className={cn(
        'min-h-11 cursor-pointer gap-2.5 rounded-xl px-3 text-base',
        TONE_CLASS_NAMES[item.tone],
      )}
    >
      {Icon === null ? null : <Icon className="size-[18px]" />}
      {item.label}
    </DropdownMenuItem>
  )
}
