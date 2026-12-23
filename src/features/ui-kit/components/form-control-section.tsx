'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ChipGroup, ChipGroupLayouts } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import { PhotoCropFrames, PhotoCropper } from '@/components/shared/photo-cropper'
import { TagInput } from '@/components/shared/tag-input'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LOCALE_NATIVE_NAMES, LOCALES } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { useTranslate } from '@/lib/i18n/use-translate'
import { KitSection } from './kit-section'
import { KitSpecimen } from './kit-specimen'

interface ControlFormValues {
  language: Locale | ''
  categories: string[]
}

const SAMPLE_PHOTO_URL = '/icon-512.png'
const MAX_CATEGORIES = 5
const MAX_CATEGORY_LENGTH = 24

export function FormControlSection(): React.JSX.Element {
  const t = useTranslate()
  const form = useForm<ControlFormValues>({
    defaultValues: { language: '', categories: [t('dev.kit.chips.kitchen')] },
  })
  return (
    <KitSection title={t('dev.kit.form_controls.title')} kicker={t('dev.kit.form_controls.kicker')}>
      <Form {...form}>
        <form
          className="grid gap-5 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.form_controls.language')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                      <SelectValue placeholder={t('dev.kit.form_controls.language_placeholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {LOCALES.map((locale) => (
                      <SelectItem key={locale} value={locale}>
                        {LOCALE_NATIVE_NAMES[locale]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="categories"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.form_controls.categories')}</FormLabel>
                <FormControl>
                  <TagInput
                    ref={field.ref}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    maxTags={MAX_CATEGORIES}
                    maxTagLength={MAX_CATEGORY_LENGTH}
                    placeholder={t('dev.kit.form_controls.categories_placeholder')}
                  />
                </FormControl>
                <FormDescription>{t('dev.kit.form_controls.categories_help')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      <PhotoCropperDemo />
      <ChipGroupDemos />
    </KitSection>
  )
}

function PhotoCropperDemo(): React.JSX.Element {
  const t = useTranslate()
  const [isDisabled, setIsDisabled] = useState(false)
  return (
    <KitSpecimen label={t('dev.kit.form_controls.photo_cropper')}>
      <div className="w-full max-w-[340px]">
        <PhotoCropper
          frame={PhotoCropFrames.COVER}
          photoUrl={SAMPLE_PHOTO_URL}
          isDisabled={isDisabled}
          onCropChange={ignoreCrop}
          onUnreadable={() => {
            setIsDisabled(true)
          }}
        />
      </div>
    </KitSpecimen>
  )
}

function ignoreCrop(): void {
  return undefined
}

function ChipGroupDemos(): React.JSX.Element {
  const t = useTranslate()
  const [filter, setFilter] = useState('all')
  const [occasions, setOccasions] = useState<string[]>(['wedding'])
  const filters: readonly ChipOption[] = [
    { value: 'all', label: t('dev.kit.form_controls.all'), count: 18 },
    { value: 'available', label: t('dev.kit.chips.available'), count: 12 },
    { value: 'reserved', label: t('dev.kit.form_controls.reserved'), count: 6 },
  ].map(toPlainChipOption)
  const occasionOptions: readonly ChipOption[] = [
    { value: 'wedding', label: t('dev.kit.occasions.wedding'), count: null },
    { value: 'birth', label: t('dev.kit.occasions.birth'), count: null },
    { value: 'birthday', label: t('dev.kit.occasions.birthday'), count: null },
  ].map(toPlainChipOption)
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <KitSpecimen label={t('dev.kit.form_controls.single')}>
        <ChipGroup
          selectionMode="single"
          label={t('dev.kit.form_controls.filter')}
          options={filters}
          value={filter}
          onValueChange={setFilter}
        />
      </KitSpecimen>
      <KitSpecimen label={t('dev.kit.form_controls.multiple')}>
        <ChipGroup
          selectionMode="multiple"
          label={t('dev.kit.form_controls.occasions')}
          options={occasionOptions}
          value={occasions}
          onValueChange={setOccasions}
        />
      </KitSpecimen>
      <SwatchChipGroupDemo />
      <KitSpecimen label={t('dev.kit.form_controls.scrolling')}>
        <ChipGroup
          selectionMode="multiple"
          layout={ChipGroupLayouts.SCROLL_BELOW_DESKTOP}
          label={t('dev.kit.form_controls.occasions')}
          options={[...occasionOptions, ...filters]}
          value={occasions}
          onValueChange={setOccasions}
        />
      </KitSpecimen>
    </div>
  )
}

function SwatchChipGroupDemo(): React.JSX.Element {
  const t = useTranslate()
  const [kind, setKind] = useState('idea')
  const kindOptions: readonly ChipOption[] = [
    { value: 'idea', label: t('dev.kit.form_controls.idea'), swatchClassName: 'bg-paper-lilac' },
    { value: 'bug', label: t('dev.kit.form_controls.bug'), swatchClassName: 'bg-paper-rose' },
    {
      value: 'frustration',
      label: t('dev.kit.form_controls.frustration'),
      swatchClassName: 'bg-paper-mustard',
    },
    { value: 'other', label: t('dev.kit.form_controls.other'), swatchClassName: 'bg-paper-mint' },
  ].map((option) => ({ ...option, count: null, icon: null }))
  return (
    <KitSpecimen label={t('dev.kit.form_controls.swatches')}>
      <ChipGroup
        selectionMode="single"
        label={t('dev.kit.form_controls.kinds')}
        options={kindOptions}
        value={kind}
        onValueChange={setKind}
      />
    </KitSpecimen>
  )
}

function toPlainChipOption(option: Pick<ChipOption, 'value' | 'label' | 'count'>): ChipOption {
  return { ...option, icon: null, swatchClassName: null }
}
