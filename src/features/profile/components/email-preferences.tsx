'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId } from 'react'
import { Tag, TagTones } from '@/components/shared/tag'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useUpdateMarketingOptIn } from '@/features/profile/hooks/use-update-marketing-opt-in'
import { useTranslate } from '@/lib/i18n/use-translate'

interface EmailPreferencesProps {
  user: UserDetailParsed
}

export function EmailPreferences({ user }: EmailPreferencesProps): React.JSX.Element {
  const t = useTranslate()
  const marketingOptIn = useUpdateMarketingOptIn()
  const switchId = useId()
  const descriptionId = useId()
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <Label htmlFor={switchId} className="text-body font-bold">
            {t('profile.emails.news_label')}
          </Label>
          <p id={descriptionId} className="text-[13px] leading-[19px] text-muted-foreground">
            {t('profile.emails.news_description')}
          </p>
        </div>
        <Switch
          id={switchId}
          checked={user.isMarketingOptedIn}
          aria-describedby={descriptionId}
          onCheckedChange={(isChecked) => {
            marketingOptIn.mutate(isChecked)
          }}
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-surface pt-3">
        <div className="flex min-w-0 flex-col">
          <p className="font-bold">{t('profile.emails.account_label')}</p>
          <p className="text-[13px] leading-[19px] text-muted-foreground">
            {t('profile.emails.account_description')}
          </p>
        </div>
        <Tag tone={TagTones.NEUTRAL} className="max-w-none shrink-0">
          {t('profile.emails.required')}
        </Tag>
      </div>
    </div>
  )
}
