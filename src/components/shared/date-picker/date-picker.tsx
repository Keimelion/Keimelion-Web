'use client'

import * as React from 'react'
import { CalendarIcon, CloseIcon } from '@/components/icons'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { FIELD_CONTROL_CLASS_NAME } from '@/components/ui/field-styles'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { fromCalendarDate, toCalendarDate } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { cn } from '@/lib/utils'
import { Calendar } from './calendar'

export const DatePickerAppearances = {
  FIELD: 'field',
  INLINE: 'inline',
} as const

export type DatePickerAppearance =
  (typeof DatePickerAppearances)[keyof typeof DatePickerAppearances]

interface DatePickerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'onChange' | 'children'
> {
  value: Date | null
  onValueChange: (value: Date | null) => void
  label: string
  placeholder: string
  appearance: DatePickerAppearance
  isClearable?: boolean
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value,
      onValueChange,
      label,
      placeholder,
      appearance,
      isClearable = true,
      className,
      ...triggerProps
    },
    ref,
  ) => {
    const t = useTranslate()
    const isDesktop = useIsDesktopViewport()
    const [isOpen, setIsOpen] = React.useState(false)
    const localDay = value === null ? null : fromCalendarDate(value)
    const selectDate = (date: Date | null): void => {
      onValueChange(date === null ? null : toCalendarDate(date))
      setIsOpen(false)
    }
    const isInline = appearance === DatePickerAppearances.INLINE
    const trigger = (
      <DateTrigger
        ref={ref}
        value={localDay}
        placeholder={placeholder}
        isInline={isInline}
        className={className}
        onOpen={
          isDesktop
            ? null
            : () => {
                setIsOpen(true)
              }
        }
        {...triggerProps}
      />
    )
    const calendar = <Calendar selected={localDay} onSelect={selectDate} />
    return (
      <div
        className={cn('min-w-0', isInline ? 'inline-flex items-center gap-1' : 'relative w-full')}
      >
        {isDesktop ? (
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            <PopoverContent align="start" aria-label={label} className="w-auto p-3">
              {calendar}
            </PopoverContent>
          </Popover>
        ) : (
          <>
            {trigger}
            <BottomSheet open={isOpen} onOpenChange={setIsOpen} title={label} description={null}>
              <div className="mt-3 flex justify-center">{calendar}</div>
            </BottomSheet>
          </>
        )}
        {value === null || !isClearable || triggerProps.disabled === true ? null : (
          <button
            type="button"
            onClick={() => {
              onValueChange(null)
            }}
            className={cn(
              'touch-target inline-flex cursor-pointer items-center justify-center rounded-pill text-muted-foreground transition-press outline-none hover:bg-sunken hover:text-ink focus-ring',
              isInline ? 'size-7 text-current' : 'absolute top-1/2 right-2 size-9 -translate-y-1/2',
            )}
          >
            <CloseIcon className="size-4" />
            <span className="sr-only">{t('common.date_picker.clear')}</span>
          </button>
        )}
      </div>
    )
  },
)
DatePicker.displayName = 'DatePicker'

interface DateTriggerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'onChange' | 'children'
> {
  value: Date | null
  placeholder: string
  isInline: boolean
  onOpen: (() => void) | null
}

const DateTrigger = React.forwardRef<HTMLButtonElement, DateTriggerProps>(
  (
    {
      value,
      placeholder,
      isInline,
      onOpen,
      className,
      onClick,
      'aria-describedby': describedBy,
      ...props
    },
    ref,
  ) => {
    const t = useTranslate()
    const valueId = React.useId()
    return (
      <button
        ref={ref}
        type="button"
        aria-haspopup="dialog"
        aria-describedby={[valueId, describedBy].filter(Boolean).join(' ')}
        onClick={(event) => {
          onClick?.(event)
          onOpen?.()
        }}
        className={cn(
          isInline
            ? 'touch-target inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-lg px-1 text-left outline-none hover:bg-ink/5 focus-ring'
            : cn(
                FIELD_CONTROL_CLASS_NAME,
                'flex h-13 cursor-pointer items-center gap-2.5 pr-12 text-left',
              ),
          value === null && !isInline && 'text-muted-foreground',
          className,
        )}
        {...props}
      >
        <CalendarIcon className={cn(isInline ? 'size-[13px]' : 'size-[18px] text-rule-strong')} />
        <span
          id={valueId}
          className={cn('min-w-0 truncate', isInline && 'leading-5 underline underline-offset-3')}
        >
          {value === null
            ? placeholder
            : t(isInline ? 'common.date_picker.inline_value' : 'common.date_picker.value', {
                date: value.getTime(),
              })}
        </span>
      </button>
    )
  },
)
DateTrigger.displayName = 'DateTrigger'
