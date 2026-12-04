'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId } from 'react'
import { Tag, TagTones } from '@/components/shared/tag'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useUpdateEmailPreference } from '@/features/profile/hooks/use-update-email-preference'
import type { EmailPreference } from '@/features/profile/hooks/use-update-email-preference'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

interface EmailPreferenceCopy {
  label: MessageId
  description: MessageId
}

const EMAIL_PREFERENCE_COPY: Record<EmailPreference, EmailPreferenceCopy> = {
  news: {
    label: 'profile.emails.news_label',
    description: 'profile.emails.news_description',
  },
  giftReserved: {
    label: 'profile.emails.gift_reserved_label',
    description: 'profile.emails.gift_reserved_description',
  },
}

interface EmailPreferencesProps {
  user: UserDetailParsed
}

export function EmailPreferences({ user }: EmailPreferencesProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3">
      <EmailPreferenceSwitch preference="news" isEnabled={user.emailPreferences.news} />
      <div className="border-t border-surface pt-3">
        <EmailPreferenceSwitch
          preference="giftReserved"
          isEnabled={user.emailPreferences.giftReserved}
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

interface EmailPreferenceSwitchProps {
  preference: EmailPreference
  isEnabled: boolean
}

function EmailPreferenceSwitch({
  preference,
  isEnabled,
}: EmailPreferenceSwitchProps): React.JSX.Element {
  const t = useTranslate()
  const update = useUpdateEmailPreference(preference)
  const switchId = useId()
  const descriptionId = useId()
  const copy = EMAIL_PREFERENCE_COPY[preference]
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col">
        <Label htmlFor={switchId} className="text-body font-bold">
          {t(copy.label)}
        </Label>
        <p id={descriptionId} className="text-[13px] leading-[19px] text-muted-foreground">
          {t(copy.description)}
        </p>
      </div>
      <Switch
        id={switchId}
        checked={isEnabled}
        aria-describedby={descriptionId}
        onCheckedChange={(isChecked) => {
          update.mutate(isChecked)
        }}
      />
    </div>
  )
}
