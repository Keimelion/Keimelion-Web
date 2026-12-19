export const InvitationsLayouts = {
  SCREEN: 'screen',
  SECTION: 'section',
} as const

export type InvitationsLayout = (typeof InvitationsLayouts)[keyof typeof InvitationsLayouts]
