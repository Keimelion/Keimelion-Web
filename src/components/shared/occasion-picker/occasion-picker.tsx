'use client'

import * as React from 'react'
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { motion } from 'motion/react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { MotionDurations } from '@/lib/motion'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const SELECTED_POP_SCALE = [1, 1.12, 1]

export interface OccasionPickerOption {
  value: string
  label: string
  slug: string
}

interface OccasionPickerProps extends Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'children'
> {
  value: string | null
  onValueChange: (value: string) => void
  label: string
  options: readonly OccasionPickerOption[]
}

export const OccasionPicker = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  OccasionPickerProps
>(({ value, onValueChange, label, options, className, ...rootProps }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    value={value}
    onValueChange={onValueChange}
    aria-label={label}
    orientation="horizontal"
    className={cn('flex flex-wrap justify-between gap-y-3 lg:justify-start lg:gap-1.5', className)}
    {...rootProps}
  >
    {options.map((option) => (
      <OccasionTile key={option.value} option={option} isSelected={option.value === value} />
    ))}
  </RadioGroupPrimitive.Root>
))
OccasionPicker.displayName = 'OccasionPicker'

interface OccasionTileProps {
  option: OccasionPickerOption
  isSelected: boolean
}

function OccasionTile({ option, isSelected }: OccasionTileProps): React.JSX.Element {
  const paper = getOccasionPaper(option.slug)
  return (
    <RadioGroupPrimitive.Item
      value={option.value}
      className="flex w-[66px] cursor-pointer flex-col items-center gap-1.5 rounded-[18px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
    >
      <motion.span
        initial={false}
        animate={{ scale: isSelected ? SELECTED_POP_SCALE : 1 }}
        transition={{ duration: MotionDurations.M, ease: 'easeInOut' }}
        className={cn(
          'flex size-[58px] items-center justify-center rounded-[18px] transition-[outline-color] lg:size-16',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
          isSelected && 'outline-2 outline-offset-[3px] outline-ink',
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-8" />
      </motion.span>
      <span className="text-xs leading-4 font-semibold">{option.label}</span>
    </RadioGroupPrimitive.Item>
  )
}
