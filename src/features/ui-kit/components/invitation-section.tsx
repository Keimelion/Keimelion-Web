'use client'

import { OccasionIcon } from '@/components/shared/occasion-icon'
import { InvitationTile } from '@/features/collaboration/components/invitation-tile'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import {
  QUIET_ICON_CLASS_NAME,
  QuietPlaceholder,
} from '@/features/lists/components/quiet-placeholder'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers, OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { OccasionShapes } from '@/lib/occasions/occasion-shape'
import { KitSection } from './kit-section'
import { ReplayStage } from './replay-stage'

const SAMPLE_CREATED_AT = new Date('2026-12-01T12:00:00.000Z')
const SAMPLE_EXPIRES_AT = new Date('2026-12-15T12:00:00.000Z')
const SAMPLE_SLUGS = Object.values(OccasionSlugs)

const NO_OP = (): void => undefined

export function InvitationSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <KitSection title={t('dev.kit.invitations.title')} kicker={t('dev.kit.invitations.kicker')}>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_SLUGS.map((slug) => (
          <li key={slug} className="min-w-0">
            <ReplayStage animationName={`envelope ${slug}`} onReplay={null}>
              <InvitationTile
                invite={buildSampleInvite(slug, t('dev.kit.countdown.wedding_title'))}
                occasionSlug={slug}
                isAccepting={false}
                isAnswerLocked={false}
                onAccept={NO_OP}
                onDecline={NO_OP}
              />
            </ReplayStage>
          </li>
        ))}
      </ul>
      <QuietPlaceholder
        paper={OccasionPapers.ROSE}
        icon={<OccasionIcon shape={OccasionShapes.CLOUD} className={QUIET_ICON_CLASS_NAME} />}
        title={t('lists.overview.friends_quiet_title')}
        body={t('lists.overview.friends_quiet_body')}
      />
    </KitSection>
  )
}

function buildSampleInvite(slug: OccasionSlug, title: string): ReceivedInvite {
  return {
    id: slug,
    list: { id: slug, title, occasionTypeId: null },
    inviter: { id: 'sam', username: 'Sam', avatar: null },
    invitedEmail: 'lea@example.com',
    role: 'editor',
    createdAt: SAMPLE_CREATED_AT,
    expiresAt: SAMPLE_EXPIRES_AT,
  }
}
