'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  THEME_LABEL_IDS,
  ThemeSettings,
  crossFadeThemeChange,
  isThemeSetting,
  resolveThemeSetting,
} from './theme-settings'
import type { ThemeSetting } from './theme-settings'

interface ThemeOption {
  value: ThemeSetting
  icon: LucideIcon
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: ThemeSettings.LIGHT, icon: Sun },
  { value: ThemeSettings.DARK, icon: Moon },
  { value: ThemeSettings.SYSTEM, icon: Monitor },
]

export function ThemePicker(): React.JSX.Element {
  const { theme, setTheme } = useTheme()
  const t = useTranslate()

  const selectTheme = (value: string): void => {
    if (!isThemeSetting(value)) return
    crossFadeThemeChange(() => {
      setTheme(value)
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm">
          <Sun aria-hidden="true" className="size-[1.2rem] dark:hidden" />
          <Moon aria-hidden="true" className="hidden size-[1.2rem] dark:block" />
          <span className="sr-only">{t('common.theme_picker.select_theme')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={resolveThemeSetting(theme)} onValueChange={selectTheme}>
          {THEME_OPTIONS.map(({ value, icon: Icon }) => (
            <DropdownMenuRadioItem key={value} value={value} className="gap-2">
              <Icon aria-hidden="true" className="size-4" />
              {t(THEME_LABEL_IDS[value])}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
