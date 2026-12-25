export const ProfileMobileSheets = {
  PERSONAL_INFO: 'personal-info',
  EMAIL_ADDRESS: 'email-address',
  PASSWORD: 'password',
  APPEARANCE: 'appearance',
  EMAILS: 'emails',
  DOWNLOAD_DATA: 'download-data',
} as const

export type ProfileMobileSheet = (typeof ProfileMobileSheets)[keyof typeof ProfileMobileSheets]
