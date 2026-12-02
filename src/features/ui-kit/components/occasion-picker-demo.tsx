'use client'

import { useState } from 'react'
import { OccasionPicker } from '@/components/shared/occasion-picker'
import type { OccasionPickerOption } from '@/components/shared/occasion-picker'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

const UNKNOWN_OCCASION_SLUG = 'retirement'

export function OccasionPickerDemo(): React.JSX.Element {
  const t = useTranslate()
  const options: OccasionPickerOption[] = [
    {
      value: OccasionSlugs.WEDDING,
      slug: OccasionSlugs.WEDDING,
      label: t('dev.kit.occasions.wedding'),
    },
    { value: OccasionSlugs.BIRTH, slug: OccasionSlugs.BIRTH, label: t('dev.kit.occasions.birth') },
    {
      value: OccasionSlugs.FIRST_HOME,
      slug: OccasionSlugs.FIRST_HOME,
      label: t('dev.kit.occasions.first_home'),
    },
    {
      value: OccasionSlugs.BIRTHDAY,
      slug: OccasionSlugs.BIRTHDAY,
      label: t('dev.kit.occasions.birthday'),
    },
    {
      value: UNKNOWN_OCCASION_SLUG,
      slug: UNKNOWN_OCCASION_SLUG,
      label: t('dev.kit.occasions.any_moment'),
    },
  ]
  const [value, setValue] = useState<string | null>(OccasionSlugs.BIRTHDAY)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <OccasionPicker
        value={value}
        onValueChange={setValue}
        label={t('dev.kit.occasions.picker')}
        options={options}
      />
      <OccasionPicker
        value={null}
        onValueChange={setValue}
        label={t('dev.kit.occasions.picker_disabled')}
        options={options}
        disabled
      />
    </div>
  )
}
