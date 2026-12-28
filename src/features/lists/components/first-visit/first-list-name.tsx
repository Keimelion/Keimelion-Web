'use client'

import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { Control } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'

const ARRIVAL_RISE_PX = 16

interface FirstListNameProps {
  control: Control<ListFormInput>
  suggestedName: string
  isPending: boolean
}

export function FirstListName({
  control,
  suggestedName,
  isPending,
}: FirstListNameProps): React.JSX.Element {
  const t = useTranslate()
  const rowRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useShouldReduceMotion()
  useEffect(() => {
    rowRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    })
  }, [shouldReduceMotion])
  return (
    <motion.div
      ref={rowRef}
      initial={{ opacity: 0, y: ARRIVAL_RISE_PX }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MotionDurations.M, ease: MotionEasings.SPRING }}
      className="mt-5 grid scroll-mb-28 grid-cols-1 items-start gap-3.5 min-[761px]:mt-[26px] min-[761px]:grid-cols-[minmax(0,1fr)_auto] lg:scroll-mb-8"
    >
      <FormField
        control={control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('lists.first_visit.name_label')}</FormLabel>
            <FormControl>
              <Input
                autoComplete="off"
                disabled={isPending}
                className="h-14 rounded-[18px] bg-surface text-[17px] font-semibold"
                {...field}
                onBlur={() => {
                  if (field.value.trim() === '') field.onChange(suggestedName)
                  field.onBlur()
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button
        type="submit"
        isLoading={isPending}
        className="min-h-14 px-7 text-[17px] min-[761px]:mt-7"
      >
        {t('lists.first_visit.submit')}
      </Button>
    </motion.div>
  )
}
