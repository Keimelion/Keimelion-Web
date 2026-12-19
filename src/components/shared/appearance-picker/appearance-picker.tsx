'use client'

import { useTheme } from 'next-themes'
import { useId } from 'react'
import {
  THEME_LABEL_IDS,
  THEME_SETTINGS,
  ThemeSettings,
  crossFadeThemeChange,
  isThemeSetting,
  resolveThemeSetting,
} from '@/components/shared/theme-picker/theme-settings'
import type { ThemeSetting } from '@/components/shared/theme-picker/theme-settings'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const LIGHT_SCOPE_CLASS_NAME = 'light'
const DARK_SCOPE_CLASS_NAME = 'dark'

interface AppearancePickerProps {
  label: string
}

export function AppearancePicker({ label }: AppearancePickerProps): React.JSX.Element {
  const { theme, setTheme } = useTheme()
  const t = useTranslate()
  const baseId = useId()
  const selectedSetting = resolveThemeSetting(theme)

  const selectTheme = (value: string): void => {
    if (!isThemeSetting(value)) return
    crossFadeThemeChange(() => {
      setTheme(value)
    })
  }

  return (
    <RadioGroup
      value={selectedSetting}
      onValueChange={selectTheme}
      aria-label={label}
      className="grid grid-cols-3 gap-3 lg:flex lg:justify-start lg:gap-7"
    >
      {THEME_SETTINGS.map((setting) => (
        <label
          key={setting}
          htmlFor={`${baseId}-${setting}`}
          className="flex min-w-0 cursor-pointer flex-col items-center gap-2.5"
        >
          <ThemePreview setting={setting} isSelected={setting === selectedSetting} />
          <span className="flex items-center gap-2 text-sm font-bold">
            <RadioGroupItem id={`${baseId}-${setting}`} value={setting} />
            {t(THEME_LABEL_IDS[setting])}
          </span>
        </label>
      ))}
    </RadioGroup>
  )
}

interface ThemePreviewProps {
  setting: ThemeSetting
  isSelected: boolean
}

function ThemePreview({ setting, isSelected }: ThemePreviewProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      data-theme-preview={setting}
      className={cn(
        'relative block aspect-[3/4] w-full max-w-[150px] overflow-hidden rounded-thumb transition-press lg:aspect-auto lg:h-[110px] lg:w-[150px]',
        isSelected
          ? 'shadow-[0_0_0_3px_var(--raised),0_0_0_5px_var(--ink)]'
          : 'shadow-[0_0_0_1px_var(--rule)]',
      )}
    >
      <PreviewScreen
        scopeClassName={
          setting === ThemeSettings.DARK ? DARK_SCOPE_CLASS_NAME : LIGHT_SCOPE_CLASS_NAME
        }
        className={null}
      />
      {setting === ThemeSettings.SYSTEM ? (
        <PreviewScreen
          scopeClassName={DARK_SCOPE_CLASS_NAME}
          className="[clip-path:polygon(100%_0,100%_100%,0_100%)]"
        />
      ) : null}
    </span>
  )
}

interface PreviewScreenProps {
  scopeClassName: string
  className: string | null
}

function PreviewScreen({ scopeClassName, className }: PreviewScreenProps): React.JSX.Element {
  return (
    <span
      className={cn(
        scopeClassName,
        'absolute inset-0 flex flex-col gap-1.5 bg-surface p-2.5',
        className,
      )}
    >
      <span className="h-[30px] shrink-0 rounded-lg bg-paper-lilac" />
      <span className="h-[22px] shrink-0 rounded-[7px] bg-raised" />
      <span className="h-[22px] shrink-0 rounded-[7px] bg-raised" />
      <span className="h-2 w-[44%] shrink-0 rounded-pill bg-ink opacity-50" />
    </span>
  )
}
