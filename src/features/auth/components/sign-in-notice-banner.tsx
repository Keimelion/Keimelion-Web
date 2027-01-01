'use client'

import { AnimatePresence } from 'motion/react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { CheckIcon } from '@/components/icons'
import { CalloutTones } from '@/components/shared/callout'
import { PageBanner } from '@/components/shared/page-banner'
import {
  SignInNoticeKinds,
  clearSignInNotice,
  useSignInNotice,
} from '@/features/auth/sign-in-notice-store'
import type { SignInNotice, SignInNoticeKind } from '@/features/auth/sign-in-notice-store'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'

interface NoticeMessageIds {
  title: MessageId
  description: MessageId
}

const MESSAGE_IDS: Readonly<Record<SignInNoticeKind, NoticeMessageIds>> = {
  [SignInNoticeKinds.PROVIDER_LINKED]: {
    title: 'auth.sign_in_notice.linked_title',
    description: 'auth.sign_in_notice.password_still_works',
  },
  [SignInNoticeKinds.PROVIDER_UNLINKED]: {
    title: 'auth.sign_in_notice.unlinked_title',
    description: 'auth.sign_in_notice.use_password',
  },
  [SignInNoticeKinds.PROVIDER_ADDED]: {
    title: 'auth.sign_in_notice.added_title',
    description: 'auth.sign_in_notice.password_still_works',
  },
  [SignInNoticeKinds.PASSWORD_SET]: {
    title: 'auth.sign_in_notice.password_set_title',
    description: 'auth.sign_in_notice.provider_still_works',
  },
}

export function SignInNoticeBanner(): React.JSX.Element {
  const notice = useSignInNotice()
  return (
    <div role="status">
      <AnimatePresence initial={false}>
        {notice === null ? null : <NoticeBanner key={notice.kind} notice={notice} />}
      </AnimatePresence>
    </div>
  )
}

interface NoticeBannerProps {
  notice: SignInNotice
}

function NoticeBanner({ notice }: NoticeBannerProps): React.JSX.Element {
  const t = useTranslate()
  const pathname = usePathname()
  const [arrivalPathname] = useState(pathname)
  const shouldReduceMotion = useShouldReduceMotion()
  const { title, description } = MESSAGE_IDS[notice.kind]
  const values = { provider: notice.providerName }

  useEffect(() => {
    if (pathname !== arrivalPathname) clearSignInNotice()
  }, [pathname, arrivalPathname])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' })
  }, [notice, shouldReduceMotion])

  return (
    <PageBanner
      tone={CalloutTones.GLASS}
      title={t(title, values)}
      icon={CheckIcon}
      action={null}
      onDismiss={clearSignInNotice}
    >
      {t(description, values)}
    </PageBanner>
  )
}
