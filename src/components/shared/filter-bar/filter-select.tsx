'use client'

import { useId } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface FilterSelectOption<Value extends string> {
  value: Value
  label: string
}

interface FilterSelectProps<Value extends string> {
  label: string
  value: Value
  options: readonly FilterSelectOption<Value>[]
  onValueChange: (value: Value) => void
  className?: string | undefined
}

export function FilterSelect<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  className,
}: FilterSelectProps<Value>): React.JSX.Element {
  const labelId = useId()
  return (
    <div
      className={cn('flex shrink-0 items-center justify-between gap-2.5 pl-2 font-bold', className)}
    >
      <span id={labelId} className="shrink-0">
        {label}
      </span>
      <Select
        value={value}
        onValueChange={(picked) => {
          const pickedOption = options.find((option) => option.value === picked)
          if (pickedOption !== undefined) onValueChange(pickedOption.value)
        }}
      >
        <SelectTrigger
          aria-labelledby={labelId}
          className="h-[46px] w-auto rounded-pill bg-surface px-4 text-[15px] font-bold shadow-none lg:h-12 lg:text-base dark:bg-sunken"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
