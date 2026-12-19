import { useId } from 'react'
import { cn } from '@/lib/utils'

export const FamilyMembers = {
  GRANDMA: 'grandma',
  GRANDPA: 'grandpa',
  AUNT: 'aunt',
  COUSIN: 'cousin',
} as const

export type FamilyMember = (typeof FamilyMembers)[keyof typeof FamilyMembers]

interface FamilyLook {
  background: string
  skin: string
  shirt: string
}

const FAMILY_LOOKS: Readonly<Record<FamilyMember, FamilyLook>> = {
  [FamilyMembers.GRANDMA]: {
    background: 'fill-paper-lilac',
    skin: 'fill-parcel-top',
    shirt: 'fill-gift-rose',
  },
  [FamilyMembers.GRANDPA]: {
    background: 'fill-paper-sky',
    skin: 'fill-parcel-left',
    shirt: 'fill-gift-mint',
  },
  [FamilyMembers.AUNT]: {
    background: 'fill-paper-mustard',
    skin: 'fill-parcel-top',
    shirt: 'fill-gift-sky',
  },
  [FamilyMembers.COUSIN]: {
    background: 'fill-paper-mint',
    skin: 'fill-parcel-right',
    shirt: 'fill-gift-mustard',
  },
}

interface FamilyAvatarProps {
  member: FamilyMember
  className?: string | undefined
}

export function FamilyAvatar({ member, className }: FamilyAvatarProps): React.JSX.Element {
  const clipId = useId()
  const look = FAMILY_LOOKS[member]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      className={cn('size-8 shrink-0 rounded-full', className)}
    >
      <clipPath id={clipId}>
        <circle cx="20" cy="20" r="20" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect width="40" height="40" className={look.background} />
        {member === FamilyMembers.AUNT ? (
          <path d="M8 36V21a12 12 0 0 1 24 0v15z" className="fill-brand-deep" />
        ) : null}
        <path d="M7 42a13 10 0 0 1 26 0z" className={look.shirt} />
        <rect x="17" y="29" width="6" height="5" rx="2" className={look.skin} />
        <circle cx="20" cy="21" r="10" className={look.skin} />
        <FamilyHair member={member} />
        <circle cx="16.5" cy="22" r="1.2" className="fill-ink" />
        <circle cx="23.5" cy="22" r="1.2" className="fill-ink" />
        <path
          d="M16.5 26q3.5 2.6 7 0"
          fill="none"
          strokeWidth="1.3"
          strokeLinecap="round"
          className="stroke-ink"
        />
        {member === FamilyMembers.GRANDMA ? (
          <g fill="none" strokeWidth="1" className="stroke-ink">
            <circle cx="16.5" cy="22" r="2.8" />
            <circle cx="23.5" cy="22" r="2.8" />
            <path d="M19.3 22h1.4" />
          </g>
        ) : null}
      </g>
    </svg>
  )
}

interface FamilyHairProps {
  member: FamilyMember
}

function FamilyHair({ member }: FamilyHairProps): React.JSX.Element {
  switch (member) {
    case FamilyMembers.GRANDMA:
      return (
        <g className="fill-rule-strong">
          <circle cx="20" cy="9" r="4.5" />
          <path d="M9.5 20a10.5 10.5 0 0 1 21 0c-3-3.5-7-5-10.5-5s-7.5 1.5-10.5 5z" />
        </g>
      )
    case FamilyMembers.GRANDPA:
      return (
        <g className="fill-rule-strong">
          <ellipse cx="10.5" cy="21" rx="1.8" ry="3.5" />
          <ellipse cx="29.5" cy="21" rx="1.8" ry="3.5" />
          <path d="M16 25.5q4 2.4 8 0q-4 .9-8 0z" />
        </g>
      )
    case FamilyMembers.AUNT:
      return (
        <path
          d="M9.5 21a10.5 10.5 0 0 1 21 0c-2-1-5-3.5-6.5-6-2 3-7 5.5-14.5 6z"
          className="fill-brand-deep"
        />
      )
    case FamilyMembers.COUSIN:
      return (
        <path
          d="M9.5 19a10.5 10.5 0 0 1 21 0c-2.5-2-5-2.6-7-2.2-1.6-.9-3.8-1-6 0-2.8-.2-5.4.6-8 2.2z"
          className="fill-ink"
        />
      )
    default:
      return member satisfies never
  }
}
