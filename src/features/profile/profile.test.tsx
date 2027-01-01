import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserEvent } from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type {
  CurrentUserDetailParsed,
  EmailPreferencesParsed,
  LoginRequestInput,
  LoginResponseParsed,
  UsersChangePasswordRequestInput,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
  UsersRequestEmailChangeRequestInput,
  UsersSetPasswordRequestInput,
  UsersUpdateProfileRequestInput,
} from '@keimelion/sdk/schemas'
import { createElement, useEffect, useEffectEvent } from 'react'
import type { Area } from 'react-easy-crop'
import type { PhotoCrop } from './crop-photo'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { I18nProvider } from '@/lib/i18n/i18n-provider'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { MAX_PHOTO_BYTES } from '@/lib/photo-upload'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockImageLoading } from '@/test/image-mock'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { clearSignInNotice } from '@/features/auth/sign-in-notice-store'
import { SignInNoticeBanner } from '@/features/auth/components/sign-in-notice-banner'
import { ChangePasswordForm } from './components/change-password'
import { PersonalInfoForm } from './components/personal-info-form'
import { ProfileScreen } from './components/profile-screen'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const themeState = vi.hoisted(() => ({ theme: undefined as string | undefined, setTheme: vi.fn() }))
const notify = vi.hoisted(() => ({ notifySuccess: vi.fn(), notifyError: vi.fn() }))
const usersApi = vi.hoisted(() => ({
  fetchCurrentUser: vi.fn<() => Promise<CurrentUserDetailParsed>>(),
  updateCurrentUser:
    vi.fn<(input: UsersUpdateProfileRequestInput) => Promise<CurrentUserDetailParsed>>(),
  uploadCurrentUserPhoto: vi.fn<(photo: File) => Promise<CurrentUserDetailParsed>>(),
  setPassword: vi.fn<(input: UsersSetPasswordRequestInput) => Promise<CurrentUserDetailParsed>>(),
  unlinkProvider: vi.fn<() => Promise<CurrentUserDetailParsed>>(),
  changePassword: vi.fn<(input: UsersChangePasswordRequestInput) => Promise<void>>(),
  requestEmailChange: vi.fn<(input: UsersRequestEmailChangeRequestInput) => Promise<void>>(),
  fetchMyReservations:
    vi.fn<
      (query: UsersListReservationsQueryInput) => Promise<UsersListReservationsResponseParsed>
    >(),
  deleteMyAccount: vi.fn<() => Promise<void>>(),
  exportMyDataArchive: vi.fn<() => Promise<Blob>>(),
}))
const navigation = vi.hoisted(() => ({
  navigateWithFullReload: vi.fn<(path: string) => void>(),
  stopNavigation: vi.fn(),
  isLeavingPage: vi.fn(() => false),
}))
const cropping = vi.hoisted(() => ({
  cropPhoto: vi.fn<(crop: PhotoCrop) => Promise<File>>(),
}))
const authApi = vi.hoisted(() => ({
  login: vi.fn<(input: LoginRequestInput) => Promise<LoginResponseParsed>>(),
  logout: vi.fn<() => Promise<void>>(),
  resendVerification: vi.fn<(email: string) => Promise<{ message: string }>>(),
}))

vi.mock('@/lib/full-page-navigation', () => navigation)
vi.mock('next/navigation', () => ({
  usePathname: () => '/profile',
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(window.location.search),
}))
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: themeState.theme, setTheme: themeState.setTheme }),
}))
vi.mock('./crop-photo', () => ({ ...cropping, QUARTER_TURN_DEGREES: 90 }))
vi.mock('react-easy-crop', () => ({ default: CropperStub }))
vi.mock('@/lib/notify', () => notify)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/data-access/lists/lists.api', () => ({
  fetchLists: vi.fn(() => new Promise(() => undefined)),
}))
vi.mock('@/data-access/occasion-types/occasion-types.api', () => ({
  fetchOccasionTypes: vi.fn(() => new Promise(() => undefined)),
}))

const PHOTO_URL = 'blob:lea'
const CROP_AREA: Area = { x: 10, y: 20, width: 300, height: 300 }

function CropperStub({
  rotation,
  onCropComplete,
  mediaProps,
}: CropperStubProps): React.JSX.Element {
  const emitCrop = useEffectEvent(() => {
    onCropComplete(CROP_AREA, CROP_AREA)
  })
  useEffect(() => {
    emitCrop()
  }, [rotation])
  return createElement('img', { 'data-testid': 'cropped-photo', ...mediaProps })
}

interface CropperStubProps {
  rotation: number
  onCropComplete: (area: Area, areaPixels: Area) => void
  mediaProps: React.ImgHTMLAttributes<HTMLImageElement>
}

const GOOGLE: OfferedProvider = { provider: 'google', clientId: 'client-id' }
const CREATED_AT = new Date('2026-06-01T00:00:00.000Z')
const NEW_PASSWORD = 'a-much-longer-password'
const SETTLE_DELAY_MS = 20

const LEA: CurrentUserDetailParsed = {
  id: '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90',
  email: 'lea@example.com',
  username: 'Léa',
  authProvider: 'email',
  hasPassword: true,
  linkedProviders: [],
  role: 'user',
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: CREATED_AT,
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: false },
  locale: 'en' as const,
  emailVerifiedAt: CREATED_AT,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
}

const LINKED_LEA: CurrentUserDetailParsed = { ...LEA, linkedProviders: ['google'] }

const GOOGLE_ONLY_LEA: CurrentUserDetailParsed = {
  ...LINKED_LEA,
  authProvider: 'google',
  hasPassword: false,
}

function withEmailPreferences(changes: Partial<EmailPreferencesParsed>): CurrentUserDetailParsed {
  return { ...LEA, emailPreferences: { ...LEA.emailPreferences, ...changes } }
}

const RESERVATION: UsersListReservationsResponseParsed['items'][number] = {
  reservation: {
    id: '30000000-0000-4000-8000-000000000001',
    quantityBooked: 1,
    createdAt: CREATED_AT,
  },
  listItem: {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Brass bedside lamp',
    quantityDesired: 1,
    imageId: null,
    image: null,
    sources: [],
    categories: [],
  },
  list: {
    id: 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4',
    slug: 'baby-nour',
    title: 'Baby Nour',
    occasionTypeId: null,
    eventDate: null,
    ownerDisplayName: null,
  },
}

function reservationsPage(total: number): UsersListReservationsResponseParsed {
  const items = total === 0 ? [] : [RESERVATION]
  return { items, pagination: { page: 1, limit: 1, total, totalPages: total } }
}

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

beforeEach(() => {
  mockDesktopViewport(false)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  usersApi.fetchMyReservations.mockResolvedValue(reservationsPage(3))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  themeState.theme = undefined
  localStorage.clear()
  sessionStorage.clear()
  clearSignInNotice()
  window.history.replaceState(null, '', '/profile')
  useLocaleStore.setState({ locale: 'en' })
})

describe('ProfileScreen on mobile', () => {
  it('shows the header and the account and privacy groups, without reservations or invitations', async () => {
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Léa' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /My reservations/ })).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Current password/)).not.toBeInTheDocument()
    const account = screen.getByRole('region', { name: 'Account' })
    expect(
      within(account).getByRole('button', {
        name: /Personal info\s*Name, language$/,
      }),
    ).toBeInTheDocument()
    expect(
      within(account).getByRole('button', { name: /Login and security\s*Email, password$/ }),
    ).toBeInTheDocument()
    expect(within(account).getByRole('button', { name: /Appearance\s*System/ })).toBeInTheDocument()
    expect(
      within(account).getByRole('button', {
        name: /Email notifications\s*News off · Gift reserved off/,
      }),
    ).toBeInTheDocument()
    const privacy = screen.getByRole('region', { name: 'Privacy' })
    expect(within(privacy).getByRole('button', { name: 'Download my data' })).toBeInTheDocument()
    expect(within(privacy).getByRole('link', { name: /Legal/ })).toHaveAttribute(
      'href',
      '/en/legal',
    )
    expect(within(privacy).getByRole('button', { name: /Send feedback/ })).toBeInTheDocument()
    expect(within(privacy).getByRole('button', { name: 'Delete my account' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('sums up both email preferences on the Email notifications row', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(withEmailPreferences({ news: true }))
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(
      await screen.findByRole('button', {
        name: /Email notifications\s*News on · Gift reserved off/,
      }),
    ).toBeInTheDocument()
  })

  it('opens the email preferences in a sheet', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await user.click(await screen.findByRole('button', { name: /Email notifications/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Email notifications' })
    expect(within(sheet).getByRole('switch', { name: 'News & ideas by email' })).not.toBeChecked()
  })

  it('opens the appearance sheet and applies the chosen theme', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await user.click(await screen.findByRole('button', { name: /Appearance/ }))
    const picker = await screen.findByRole('radiogroup', { name: 'Appearance' })
    expect(within(picker).getByRole('radio', { name: 'System' })).toBeChecked()
    await user.click(within(picker).getByRole('radio', { name: 'Dark' }))

    expect(themeState.setTheme).toHaveBeenCalledWith('dark')
  })

  it('opens the download sheet and the delete account dialog from the privacy rows', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await user.click(await screen.findByRole('button', { name: 'Download my data' }))
    const downloadSheet = await screen.findByRole('dialog', { name: 'Download my data' })
    expect(within(downloadSheet).getByRole('button', { name: 'Get my data' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Delete my account' }))
    expect(
      await screen.findByRole('dialog', { name: /Here's what will be deleted/ }),
    ).toBeInTheDocument()
  })

  it('shows a skeleton while the profile loads', () => {
    usersApi.fetchCurrentUser.mockReturnValue(new Promise(() => undefined))
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading your profile')
  })

  it('shows the error state with Try again and Log out', async () => {
    usersApi.fetchCurrentUser.mockRejectedValue(apiError(500, 'INTERNAL_ERROR'))
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(
      await screen.findByRole('heading', { name: "We couldn't load your profile" }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    usersApi.fetchCurrentUser.mockResolvedValue(LEA)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Léa' })).toBeInTheDocument()
  })
})

async function openPersonalInfoSheet(user: UserEvent): Promise<HTMLElement> {
  renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)
  await user.click(await screen.findByRole('button', { name: /Personal info/ }))
  return screen.findByRole('dialog', { name: 'Personal info' })
}

async function openSecuritySheet(user: UserEvent): Promise<HTMLElement> {
  renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)
  await user.click(await screen.findByRole('button', { name: /Login and security/ }))
  return screen.findByRole('dialog', { name: 'Login and security' })
}

describe('Personal info sheet on mobile', () => {
  it('shows the form without the login details, and closes back to the profile', async () => {
    const user = userEvent.setup()
    const sheet = await openPersonalInfoSheet(user)

    expect(within(sheet).getByText(/member since/)).toBeInTheDocument()
    expect(within(sheet).getByRole('textbox', { name: 'Display name' })).toHaveValue('Léa')
    expect(within(sheet).queryByText(LEA.email)).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /Personal info/ })).toHaveFocus()
  })
})

describe('Login and security sheet on mobile', () => {
  it('asks an account without a password to set one before anything else', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(GOOGLE_ONLY_LEA)
    const sheet = await openSecuritySheet(userEvent.setup())

    expect(sheet).toHaveAccessibleDescription('You log in with Google.')
    expect(
      within(sheet).getByText('Set a password first to change your address.'),
    ).toBeInTheDocument()
    expect(within(sheet).queryByRole('button', { name: /^Change/ })).not.toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Set a password' })).toBeInTheDocument()
  })

  it('opens the password form over the sheet, and comes back to it once saved', async () => {
    usersApi.changePassword.mockResolvedValue(undefined)
    authApi.login.mockResolvedValue({ accessToken: 'access', refreshToken: 'refresh', user: LEA })
    const user = userEvent.setup()
    const securitySheet = await openSecuritySheet(user)

    await user.click(within(securitySheet).getByRole('button', { name: 'Change your password' }))
    const sheet = await screen.findByRole('dialog', { name: 'Change password' })
    await user.type(within(sheet).getByLabelText('Current password'), 'my-password')
    await user.type(within(sheet).getByLabelText('New password'), NEW_PASSWORD)
    await user.type(within(sheet).getByLabelText('Confirm the new password'), NEW_PASSWORD)
    await user.click(within(sheet).getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
    expect(securitySheet).toBeInTheDocument()
  })
})

async function fillNewPassword(
  user: UserEvent,
  dialog: HTMLElement,
  newPassword: string,
  confirmation: string,
): Promise<void> {
  await user.type(within(dialog).getByLabelText('New password'), newPassword)
  await user.type(within(dialog).getByLabelText('Type it again'), confirmation)
  await user.click(within(dialog).getByRole('button', { name: 'Save my password' }))
}

describe('First password', () => {
  beforeEach(() => {
    usersApi.fetchCurrentUser.mockResolvedValue(GOOGLE_ONLY_LEA)
  })

  it('points at both fields at once, without calling the API', async () => {
    const user = userEvent.setup()
    const sheet = await openSecuritySheet(user)
    await user.click(within(sheet).getByRole('button', { name: 'Set a password' }))
    const dialog = await screen.findByRole('dialog', { name: /Set a password/ })

    await fillNewPassword(user, dialog, 'short', 'shorter')

    expect(
      await within(dialog).findByText('A bit short: 8 characters or more.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('The two passwords are different.')).toBeInTheDocument()
    expect(usersApi.setPassword).not.toHaveBeenCalled()
  })

  it('closes the sheet and unlocks the email and Google once saved', async () => {
    usersApi.setPassword.mockResolvedValue({ ...GOOGLE_ONLY_LEA, hasPassword: true })
    const user = userEvent.setup()
    const sheet = await openSecuritySheet(user)
    await user.click(within(sheet).getByRole('button', { name: 'Set a password' }))
    const dialog = await screen.findByRole('dialog', { name: /Set a password/ })

    await fillNewPassword(user, dialog, NEW_PASSWORD, NEW_PASSWORD)

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(usersApi.setPassword.mock.lastCall?.[0]).toEqual({ newPassword: NEW_PASSWORD })
    expect(
      screen.getByRole('button', { name: /Login and security\s*Email, password$/ }),
    ).toBeInTheDocument()
    renderWithQueryClient(<SignInNoticeBanner />)
    expect(screen.getByText('Your password is ready')).toBeInTheDocument()
  })

  it('opens from the link of the removed password message', async () => {
    window.history.replaceState(null, '', '/profile?set-password=true')
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(await screen.findByRole('dialog', { name: /Set a password/ })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(window.location.search).toBe('')
  })
})

describe('Linked accounts', () => {
  async function openLinkedAccounts(user: UserEvent): Promise<HTMLElement> {
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)
    await user.click(await screen.findByRole('button', { name: /^Linked accounts/ }))
    return screen.findByRole('dialog', { name: 'Linked accounts' })
  }

  it('leaves for Google from Link, tied to the current account', async () => {
    const user = userEvent.setup()
    const sheet = await openLinkedAccounts(user)
    expect(within(sheet).getByText('Not linked')).toBeInTheDocument()

    await user.click(within(sheet).getByRole('button', { name: 'Link Google' }))

    await waitFor(() => {
      expect(navigation.navigateWithFullReload).toHaveBeenCalledOnce()
    })
    expect(JSON.parse(sessionStorage.getItem('keimelion_external_sign_in') ?? '{}')).toMatchObject({
      startPath: '/profile',
      linkingUserId: LEA.id,
    })
  })

  it('keeps Google while it is the only way to log in', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(GOOGLE_ONLY_LEA)
    const sheet = await openLinkedAccounts(userEvent.setup())

    expect(within(sheet).getByText('Linked')).toBeInTheDocument()
    expect(within(sheet).getByText('Set a password first to unlink Google.')).toBeInTheDocument()
    expect(within(sheet).queryByRole('button', { name: /link/i })).not.toBeInTheDocument()
  })

  it('unlinks with the current password, after a wrong one', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(LINKED_LEA)
    usersApi.unlinkProvider.mockRejectedValueOnce(apiError(400, ErrorCode.INVALID_CREDENTIALS))
    usersApi.unlinkProvider.mockResolvedValue(LEA)
    const user = userEvent.setup()
    const sheet = await openLinkedAccounts(user)
    await user.click(within(sheet).getByRole('button', { name: 'Unlink Google' }))
    const dialog = await screen.findByRole('dialog', { name: 'Unlink Google?' })
    expect(within(dialog).getByText(LEA.email)).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText('Current password'), 'wrong')
    await user.click(within(dialog).getByRole('button', { name: 'Unlink Google' }))
    expect(
      await within(dialog).findByText("That's not your current password. Try again."),
    ).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Current password'), '-no')
    await user.click(within(dialog).getByRole('button', { name: 'Unlink Google' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(usersApi.unlinkProvider).toHaveBeenLastCalledWith('google', {
      currentPassword: 'wrong-no',
    })
    expect(screen.getByRole('button', { name: /^Linked accounts\s*None yet$/ })).toBeInTheDocument()
  })

  it.each([
    { error: 'OAUTH_ACCOUNT_IN_USE', title: 'This Google account is already in use' },
    { error: 'OAUTH_PROVIDER_UNAVAILABLE', title: "Google didn't answer" },
  ])('opens the section and explains $error', async ({ error, title }) => {
    window.history.replaceState(null, '', `/profile?provider=google&error=${error}#linked-accounts`)
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const sheet = await screen.findByRole('dialog', { name: 'Linked accounts' })
    expect(within(sheet).getByRole('alert')).toHaveTextContent(title)
  })

  it('still shows a linked provider that is no longer offered, and nothing otherwise', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(LINKED_LEA)
    const { unmount } = renderWithQueryClient(<ProfileScreen offeredProviders={[]} />)
    expect(
      await screen.findByRole('button', { name: /^Linked accounts\s*Google$/ }),
    ).toBeInTheDocument()
    unmount()

    usersApi.fetchCurrentUser.mockResolvedValue(LEA)
    renderWithQueryClient(<ProfileScreen offeredProviders={[]} />)
    await screen.findByRole('button', { name: /Login and security/ })
    expect(screen.queryByRole('button', { name: /^Linked accounts/ })).not.toBeInTheDocument()
  })
})

describe('ProfileScreen on desktop', () => {
  beforeEach(() => {
    mockDesktopViewport(true)
  })

  it('shows every section as a card with the sticky menu, Legal under it and Log out next to the name', async () => {
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument()
    const menu = screen.getByRole('navigation', { name: 'Profile sections' })
    const menuLabels = within(menu)
      .getAllByRole('link')
      .map((link) => link.textContent)
    expect(menuLabels).toEqual([
      'Personal info',
      'Login and security',
      'Linked accounts',
      'Email notifications',
      'Appearance',
      'Privacy',
      'Legal',
    ])
    expect(within(menu).getByRole('link', { name: 'Legal' })).toHaveAttribute('href', '/en/legal')
    expect(within(menu).getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'href',
      '#appearance',
    )
    expect(document.getElementById('appearance')).toHaveAccessibleName('Appearance')
    expect(screen.queryByRole('region', { name: 'My reservations' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Invitations' })).not.toBeInTheDocument()
    expect(within(menu).queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
    const identity = screen.getByRole('region', { name: 'Identity' })
    expect(within(identity).getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    expect(within(identity).queryByText(LEA.email)).not.toBeInTheDocument()
    const security = screen.getByRole('region', { name: 'Login and security' })
    expect(within(security).getByText(LEA.email)).toBeVisible()
    expect(screen.queryByLabelText(/Current password/)).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps Save visible, and enables it with Cancel only while something differs from the saved profile', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const username = await screen.findByRole('textbox', { name: 'Display name' })
    const save = screen.getByRole('button', { name: 'Save changes' })
    expect(save).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    await user.type(username, 'x')
    expect(save).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(username).toHaveValue('Léa')
    expect(username).toHaveFocus()
    expect(save).toBeDisabled()
    expect(usersApi.updateCurrentUser).not.toHaveBeenCalled()
  })
})

const NEW_EMAIL = 'lea.martin@example.com'

describe('Change of the account email', () => {
  beforeEach(() => {
    usersApi.requestEmailChange.mockResolvedValue(undefined)
  })

  async function openEmailDialog(user: UserEvent): Promise<HTMLElement> {
    await openSecuritySheet(user)
    return clickChangeEmail(user)
  }

  async function clickChangeEmail(user: UserEvent): Promise<HTMLElement> {
    await user.click(await screen.findByRole('button', { name: 'Change your email address' }))
    return screen.findByRole('dialog', { name: 'Change your email address' })
  }

  async function submitNewEmail(
    user: UserEvent,
    dialog: HTMLElement,
    email: string,
  ): Promise<void> {
    await user.type(within(dialog).getByLabelText('New email address'), email)
    await user.type(within(dialog).getByLabelText('Current password'), 'my-password')
    await user.click(within(dialog).getByRole('button', { name: 'Send the link' }))
  }

  it('sends the link, then says where and keeps the current address in the profile', async () => {
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, NEW_EMAIL)

    expect(await within(dialog).findByRole('status')).toHaveTextContent(
      new RegExp(`We just sent a link to ${NEW_EMAIL}.*It is valid for 1 hour`),
    )
    expect(usersApi.requestEmailChange.mock.calls[0]?.[0]).toEqual({
      newEmail: NEW_EMAIL,
      currentPassword: 'my-password',
    })

    await user.click(within(dialog).getByRole('button', { name: 'Got it' }))
    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument()
    })
    const securitySheet = screen.getByRole('dialog', { name: 'Login and security' })
    expect(within(securitySheet).getByText(LEA.email)).toBeInTheDocument()
  })

  it('sends the same request again from the sent message, and warns when it fails', async () => {
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, NEW_EMAIL)
    const resend = await within(dialog).findByRole('button', { name: 'Send the link again' })

    await user.click(resend)
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledOnce()
    })
    expect(usersApi.requestEmailChange).toHaveBeenCalledTimes(2)
    expect(usersApi.requestEmailChange.mock.calls[1]?.[0]).toEqual({
      newEmail: NEW_EMAIL,
      currentPassword: 'my-password',
    })

    usersApi.requestEmailChange.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    await user.click(resend)
    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledOnce()
    })
  })

  it('starts from an empty form when opened again after sending', async () => {
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, NEW_EMAIL)
    await user.click(await within(dialog).findByRole('button', { name: 'Got it' }))
    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Change your email address' }))
    const reopened = await screen.findByRole('dialog', { name: 'Change your email address' })
    expect(within(reopened).getByLabelText('New email address')).toHaveValue('')
    expect(within(reopened).getByLabelText('Current password')).toHaveValue('')
  })

  it.each([
    [400, ErrorCode.INVALID_CREDENTIALS, 'Current password', "That's not your current password."],
    [409, ErrorCode.CONFLICT, 'New email address', "This address can't be used. Try another one."],
  ])('shows a %i %s under its field', async (status, code, label, message) => {
    usersApi.requestEmailChange.mockRejectedValue(apiError(status, code))
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, NEW_EMAIL)

    expect(await within(dialog).findByText(message)).toBeVisible()
    expect(within(dialog).getByLabelText(label)).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByLabelText('New email address')).toHaveValue(NEW_EMAIL)
  })

  it('shows a rate limit under the form', async () => {
    usersApi.requestEmailChange.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, NEW_EMAIL)

    expect(await within(dialog).findByRole('alert')).toBeVisible()
  })

  it('refuses the current address without calling the API', async () => {
    const user = userEvent.setup()
    const dialog = await openEmailDialog(user)
    await submitNewEmail(user, dialog, LEA.email.toUpperCase())

    expect(await within(dialog).findByText('This is already your address.')).toBeVisible()
    expect(usersApi.requestEmailChange).not.toHaveBeenCalled()
  })

  it('offers to resend the confirmation instead of a change while the address is not confirmed', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({ ...LEA, emailVerifiedAt: null })
    authApi.resendVerification.mockResolvedValue({ message: 'sent' })
    const user = userEvent.setup()
    await openSecuritySheet(user)

    expect(screen.getByText('Not confirmed')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Change your email address' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Resend confirmation email' }))

    expect(await screen.findByRole('button', { name: /Resend in \d+ s/ })).toBeDisabled()
    expect(authApi.resendVerification).toHaveBeenCalledWith(LEA.email)
  })

  it('marks a confirmed address', async () => {
    const user = userEvent.setup()
    await openSecuritySheet(user)

    expect(screen.getByText('Confirmed')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Resend confirmation email' }),
    ).not.toBeInTheDocument()
  })

  it('closes from Cancel on desktop without calling the API', async () => {
    mockDesktopViewport(true)
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)
    const dialog = await clickChangeEmail(user)
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument()
    })
    expect(usersApi.requestEmailChange).not.toHaveBeenCalled()
  })
})

const PHOTO = new File(['photo'], 'lea.png', { type: 'image/png' })

const revokeObjectURL = vi.fn<(url: string) => void>()

const CROPPED_PHOTO = new File(['cropped'], 'photo.jpg', { type: 'image/jpeg' })

const LEA_WITH_PHOTO: CurrentUserDetailParsed = {
  ...LEA,
  avatarImageId: '7a1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c91',
  avatar: {
    id: '7a1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c91',
    hash: 'hash',
    mime: 'image/png',
    sizeBytes: 5,
    width: 300,
    height: 300,
    createdAt: CREATED_AT,
    urls: {
      sm: 'https://cdn.example.com/lea-sm.webp',
      md: 'https://cdn.example.com/lea-md.webp',
      lg: 'https://cdn.example.com/lea-lg.webp',
    },
  },
}

function getPhotoInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  if (input === null) throw new Error('No photo input')
  return input
}

describe('Profile photo', () => {
  beforeEach(() => {
    mockDesktopViewport(true)
    mockImageLoading({ isLoaded: true })
    URL.createObjectURL = vi.fn(() => PHOTO_URL)
    URL.revokeObjectURL = revokeObjectURL
    cropping.cropPhoto.mockResolvedValue(CROPPED_PHOTO)
  })

  async function openPhotoDialog(user: UserEvent): Promise<void> {
    await user.click(await screen.findByRole('button', { name: 'Edit profile photo' }))
    await screen.findByRole('dialog', { name: 'Profile photo' })
  }

  it('crops the chosen photo, uploads the result and shows it', async () => {
    usersApi.uploadCurrentUserPhoto.mockResolvedValue(LEA_WITH_PHOTO)
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Add a photo' })
    await user.upload(getPhotoInput(), PHOTO)
    await screen.findByTestId('cropped-photo')
    expect(usersApi.uploadCurrentUserPhoto).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Rotate left' }))
    await user.click(screen.getByRole('button', { name: 'Save photo' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(cropping.cropPhoto).toHaveBeenCalledWith({
      photoUrl: PHOTO_URL,
      area: CROP_AREA,
      quarterTurns: 3,
    })
    expect(usersApi.uploadCurrentUserPhoto).toHaveBeenCalledExactlyOnceWith(CROPPED_PHOTO)
    expect(revokeObjectURL).toHaveBeenCalledWith(PHOTO_URL)
    const photo = await waitFor(() => {
      const image = document.querySelector('[src*="lea-sm"]')
      expect(image).not.toBeNull()
      return image
    })
    expect(photo).toHaveAttribute('src', 'https://cdn.example.com/lea-sm.webp')
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: 'Photo saved' })
  })

  it('opens a frame to choose a photo when there is none yet', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await user.click(await screen.findByRole('button', { name: 'Add a photo' }))

    const dialog = await screen.findByRole('dialog', { name: 'Profile photo' })
    expect(within(dialog).getByRole('button', { name: /Choose a photo/ })).toBeInTheDocument()
    expect(within(dialog).getByText('JPG, PNG or WebP, 10 MB max.')).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Remove photo' })).not.toBeInTheDocument()
  })

  it('opens the crop when a photo is dropped anywhere on the page', async () => {
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Add a photo' })
    fireEvent.drop(document.body, { dataTransfer: { types: ['Files'], files: [PHOTO] } })

    expect(await screen.findByRole('dialog', { name: 'Crop your photo' })).toBeInTheDocument()
  })

  it('uploads nothing when the crop is cancelled', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Add a photo' })
    await user.upload(getPhotoInput(), PHOTO)
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(usersApi.uploadCurrentUserPhoto).not.toHaveBeenCalled()
  })

  it('leaves the crop and says so when the file is not a readable photo', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Add a photo' })
    await user.upload(getPhotoInput(), PHOTO)
    fireEvent.error(await screen.findByTestId('cropped-photo'))

    expect(await screen.findByText('Use a JPG, PNG or WebP photo.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Profile photo' })).toBeInTheDocument()
  })

  it('removes the photo, closes the dialog and gives the focus back', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue(LEA_WITH_PHOTO)
    usersApi.updateCurrentUser.mockResolvedValue(LEA)
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await openPhotoDialog(user)
    await user.click(screen.getByRole('button', { name: 'Remove photo' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add a photo' })).toHaveFocus()
    })
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ clearAvatar: true })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: 'Photo removed' })
  })

  it.each([
    [new File(['x'], 'lea.gif', { type: 'image/gif' }), 'Use a JPG, PNG or WebP photo.'],
    [
      new File([new Uint8Array(MAX_PHOTO_BYTES + 1)], 'lea.png', { type: 'image/png' }),
      'This photo is over 10 MB. Pick a lighter one.',
    ],
  ])('refuses a wrong file, says why and offers to pick another', async (photo, message) => {
    const user = userEvent.setup({ applyAccept: false })
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Add a photo' })
    await user.upload(getPhotoInput(), photo)

    const dialog = await screen.findByRole('dialog', { name: 'Profile photo' })
    expect(within(dialog).getByText(message)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /Choose a photo/ })).toBeEnabled()
    expect(usersApi.uploadCurrentUserPhoto).not.toHaveBeenCalled()
  })

  it.each([
    [apiError(415, ErrorCode.INVALID_IMAGE_TYPE), 'Use a JPG, PNG or WebP photo.'],
    [apiError(500, 'INTERNAL_ERROR'), 'Something went wrong on our side. Please try again.'],
  ])('keeps the crop open and says why when the upload fails', async (error, message) => {
    usersApi.fetchCurrentUser.mockResolvedValue(LEA_WITH_PHOTO)
    usersApi.uploadCurrentUserPhoto.mockRejectedValue(error)
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    await screen.findByRole('button', { name: 'Edit profile photo' })
    await user.upload(getPhotoInput(), PHOTO)
    await screen.findByTestId('cropped-photo')
    await user.click(screen.getByRole('button', { name: 'Save photo' }))

    const dialog = await screen.findByRole('dialog', { name: 'Crop your photo' })
    expect(await within(dialog).findByText(message)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Save photo' })).toBeEnabled()
    expect(notify.notifySuccess).not.toHaveBeenCalled()
  })
})

describe('Email preferences', () => {
  beforeEach(() => {
    mockDesktopViewport(true)
  })

  it('rolls the switch back and warns when saving fails', async () => {
    usersApi.updateCurrentUser.mockRejectedValue(apiError(500, 'INTERNAL_ERROR'))
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const toggle = await screen.findByRole('switch', { name: 'News & ideas by email' })
    await user.click(toggle)

    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ emailPreferences: { news: true } })
    await waitFor(() => {
      expect(toggle).not.toBeChecked()
    })
    expect(notify.notifyError).toHaveBeenCalledWith({
      title: "We couldn't save your email preference. Try again.",
    })
    expect(notify.notifySuccess).not.toHaveBeenCalled()
  })

  it('turns the switch on at once and keeps it on once the server confirms', async () => {
    let confirmSave: (user: CurrentUserDetailParsed) => void = () => undefined
    usersApi.updateCurrentUser.mockReturnValue(
      new Promise((resolve) => {
        confirmSave = resolve
      }),
    )
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const toggle = await screen.findByRole('switch', { name: 'News & ideas by email' })
    await user.click(toggle)
    expect(toggle).toBeChecked()
    expect(notify.notifySuccess).not.toHaveBeenCalled()
    confirmSave(withEmailPreferences({ news: true }))

    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledExactlyOnceWith({
        title: 'Email preference saved',
      })
    })
    expect(usersApi.updateCurrentUser).toHaveBeenCalledTimes(1)
    expect(toggle).toBeChecked()
  })

  it('ignores a slower answer when the reader toggles again before it lands', async () => {
    const pendingSaves: ((user: CurrentUserDetailParsed) => void)[] = []
    usersApi.updateCurrentUser.mockImplementation(
      () =>
        new Promise((resolve) => {
          pendingSaves.push(resolve)
        }),
    )
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const toggle = await screen.findByRole('switch', { name: 'News & ideas by email' })
    await user.click(toggle)
    await user.click(toggle)
    await waitFor(() => {
      expect(pendingSaves).toHaveLength(2)
    })
    const [confirmTurnOn, confirmTurnOff] = pendingSaves
    await act(async () => {
      confirmTurnOn?.(withEmailPreferences({ news: true }))
      await new Promise((resolve) => {
        setTimeout(resolve, SETTLE_DELAY_MS)
      })
    })

    expect(toggle).not.toBeChecked()
    expect(notify.notifySuccess).not.toHaveBeenCalled()
    confirmTurnOff?.(withEmailPreferences({ news: false }))
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledOnce()
    })
    expect(toggle).not.toBeChecked()
  })
})

describe('Gift reserved email preference', () => {
  beforeEach(() => {
    mockDesktopViewport(true)
  })

  it('shows both preferences off by default next to the required account emails', async () => {
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    expect(await screen.findByRole('switch', { name: 'News & ideas by email' })).not.toBeChecked()
    expect(
      screen.getByRole('switch', { name: 'A gift was reserved on my lists' }),
    ).not.toBeChecked()
    expect(screen.getByText('required')).toBeInTheDocument()
  })

  it('saves the gift reserved preference on its own', async () => {
    usersApi.updateCurrentUser.mockResolvedValue(withEmailPreferences({ giftReserved: true }))
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const toggle = await screen.findByRole('switch', { name: 'A gift was reserved on my lists' })
    await user.click(toggle)

    expect(toggle).toBeChecked()
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({
      emailPreferences: { giftReserved: true },
    })
    expect(screen.getByRole('switch', { name: 'News & ideas by email' })).not.toBeChecked()
  })

  it('rolls back only the failed preference while the other one is saving', async () => {
    let confirmNews: (user: CurrentUserDetailParsed) => void = () => undefined
    let failGiftReserved: (error: Error) => void = () => undefined
    usersApi.updateCurrentUser.mockImplementation(
      ({ emailPreferences }) =>
        new Promise((resolve, reject) => {
          if (emailPreferences?.news === undefined) {
            failGiftReserved = reject
            return
          }
          confirmNews = resolve
        }),
    )
    const user = userEvent.setup()
    renderWithQueryClient(<ProfileScreen offeredProviders={[GOOGLE]} />)

    const news = await screen.findByRole('switch', { name: 'News & ideas by email' })
    const giftReserved = screen.getByRole('switch', { name: 'A gift was reserved on my lists' })
    await user.click(news)
    await user.click(giftReserved)
    await act(async () => {
      failGiftReserved(apiError(500, 'INTERNAL_ERROR'))
      await new Promise((resolve) => {
        setTimeout(resolve, SETTLE_DELAY_MS)
      })
    })

    expect(giftReserved).not.toBeChecked()
    expect(news).toBeChecked()
    confirmNews(withEmailPreferences({ news: true }))
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledOnce()
    })
    expect(news).toBeChecked()
    expect(notify.notifyError).toHaveBeenCalledOnce()
  })
})

describe('PersonalInfoForm', () => {
  function renderForm(): void {
    renderWithQueryClient(<PersonalInfoForm user={LEA} />)
  }

  it('rejects a username with a space inline, without calling the API', async () => {
    const user = userEvent.setup()
    renderForm()

    const firstName = screen.getByRole('textbox', { name: 'Display name' })
    await user.clear(firstName)
    await user.type(firstName, 'Léa Martin')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Letters, numbers, - and _ only, no spaces.')).toBeVisible()
    expect(firstName).toHaveAttribute('aria-invalid', 'true')
    expect(usersApi.updateCurrentUser).not.toHaveBeenCalled()
  })

  it('saves a new username and confirms inline', async () => {
    usersApi.updateCurrentUser.mockResolvedValue({ ...LEA, username: 'Lea_M' })
    const user = userEvent.setup()
    renderForm()

    const firstName = screen.getByRole('textbox', { name: 'Display name' })
    await user.clear(firstName)
    await user.type(firstName, 'Lea_M')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ username: 'Lea_M' })
    await user.type(firstName, 'x')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('shows a username taken by another account under the field', async () => {
    usersApi.updateCurrentUser.mockRejectedValue(apiError(409, ErrorCode.USERNAME_TAKEN))
    const user = userEvent.setup()
    renderForm()

    const username = screen.getByRole('textbox', { name: 'Display name' })
    await user.clear(username)
    await user.type(username, 'Lea_M')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(
      await screen.findByText('This username is already taken. Try another one.'),
    ).toBeInTheDocument()
    expect(username).toHaveAttribute('aria-invalid', 'true')
  })

  it('saves the language on the account and applies it on the device', async () => {
    usersApi.updateCurrentUser.mockResolvedValue({ ...LEA, locale: 'fr' })
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('combobox', { name: 'Language' }))
    await user.click(await screen.findByRole('option', { name: 'Français' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ locale: 'fr' })
    expect(useLocaleStore.getState().locale).toBe('fr')
    expect(router.refresh).toHaveBeenCalled()
  })

  it('saves the language of an account without a username, and lets it stay without one', async () => {
    usersApi.updateCurrentUser.mockResolvedValue({ ...LEA, username: null, locale: 'fr' })
    const user = userEvent.setup()
    renderWithQueryClient(<PersonalInfoForm user={{ ...LEA, username: null }} />)

    expect(screen.getByRole('textbox', { name: 'Display name' })).not.toBeRequired()
    await user.click(screen.getByRole('combobox', { name: 'Language' }))
    await user.click(await screen.findByRole('option', { name: 'Français' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ locale: 'fr' })
    expect(screen.getByRole('textbox', { name: 'Display name' })).toHaveValue('')
  })

  it('never removes the username an account already has', async () => {
    const user = userEvent.setup()
    renderForm()

    const username = screen.getByRole('textbox', { name: 'Display name' })
    expect(username).toBeRequired()
    await user.clear(username)
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Letters, numbers, - and _ only, no spaces.')).toBeVisible()
    expect(usersApi.updateCurrentUser).not.toHaveBeenCalled()
  })

  it('keeps the device language when the account cannot save it', async () => {
    usersApi.updateCurrentUser.mockRejectedValue(apiError(500, 'INTERNAL_ERROR'))
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('combobox', { name: 'Language' }))
    await user.click(await screen.findByRole('option', { name: 'Français' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong on our side. Please try again.',
    )
    expect(useLocaleStore.getState().locale).toBe('en')
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it('follows a language switched elsewhere and stores it with the username', async () => {
    usersApi.updateCurrentUser.mockResolvedValue({ ...LEA, username: 'Lea_M', locale: 'fr' })
    const user = userEvent.setup()
    renderWithQueryClient(
      <I18nProvider requestLocale="en">
        <PersonalInfoForm user={LEA} />
      </I18nProvider>,
    )

    act(() => {
      useLocaleStore.getState().setLocale('fr')
    })
    expect(await screen.findByRole('combobox', { name: 'Langue' })).toHaveTextContent('Français')
    const firstName = screen.getByRole('textbox', { name: 'Nom affiché' })
    await user.clear(firstName)
    await user.type(firstName, 'Lea_M')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByRole('status')).toHaveTextContent("C'est enregistré")
    expect(usersApi.updateCurrentUser).toHaveBeenCalledWith({ username: 'Lea_M', locale: 'fr' })
    expect(useLocaleStore.getState().locale).toBe('fr')
  })

  it('shows a server failure under the form', async () => {
    usersApi.updateCurrentUser.mockRejectedValue(apiError(500, 'INTERNAL_ERROR'))
    const user = userEvent.setup()
    renderForm()

    await user.type(screen.getByRole('textbox', { name: 'Display name' }), '2')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong on our side. Please try again.',
    )
  })
})

describe('ChangePasswordForm', () => {
  const onChanged = vi.fn()
  const onCancel = vi.fn()

  async function fillAndSubmit(currentPassword: string): Promise<void> {
    const user = userEvent.setup()
    renderWithQueryClient(
      <ChangePasswordForm email={LEA.email} onChanged={onChanged} onCancel={onCancel} />,
    )
    await user.type(screen.getByLabelText('Current password'), currentPassword)
    await user.type(screen.getByLabelText('New password'), NEW_PASSWORD)
    await user.type(screen.getByLabelText('Confirm the new password'), NEW_PASSWORD)
    await user.click(screen.getByRole('button', { name: 'Save' }))
  }

  it('flags a wrong current password on its field', async () => {
    usersApi.changePassword.mockRejectedValue(apiError(400, 'INVALID_CREDENTIALS'))
    await fillAndSubmit('not-my-password')

    expect(await screen.findByText("That's not your current password.")).toBeVisible()
    expect(screen.getByLabelText('Current password')).toHaveAttribute('aria-invalid', 'true')
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('leaves empty fields alone until the form is submitted', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <ChangePasswordForm email={LEA.email} onChanged={onChanged} onCancel={onCancel} />,
    )
    const currentPassword = screen.getByLabelText('Current password')
    await user.click(currentPassword)
    await user.click(screen.getByLabelText('New password'))

    expect(currentPassword).not.toHaveAttribute('aria-invalid', 'true')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => {
      expect(currentPassword).toHaveAttribute('aria-invalid', 'true')
    })
  })

  it('flags a confirmation that does not match before calling the API', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <ChangePasswordForm email={LEA.email} onChanged={onChanged} onCancel={onCancel} />,
    )
    await user.type(screen.getByLabelText('Current password'), 'my-password')
    await user.type(screen.getByLabelText('New password'), NEW_PASSWORD)
    await user.type(screen.getByLabelText('Confirm the new password'), 'something-else')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByLabelText('Confirm the new password')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(usersApi.changePassword).not.toHaveBeenCalled()
  })

  it('changes the password and opens a fresh session with it', async () => {
    usersApi.changePassword.mockResolvedValue(undefined)
    authApi.login.mockResolvedValue({ accessToken: 'access', refreshToken: 'refresh', user: LEA })
    await fillAndSubmit('my-password')

    await waitFor(() => {
      expect(onChanged).toHaveBeenCalled()
    })
    expect(usersApi.changePassword).toHaveBeenCalledWith({
      currentPassword: 'my-password',
      newPassword: NEW_PASSWORD,
    })
    expect(authApi.login).toHaveBeenCalledWith({ email: LEA.email, password: NEW_PASSWORD })
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: 'Password changed' })
  })

  it('sends to the login page when the fresh session cannot be opened', async () => {
    usersApi.changePassword.mockResolvedValue(undefined)
    authApi.login.mockRejectedValue(apiError(429, 'RATE_LIMIT_EXCEEDED'))
    await fillAndSubmit('my-password')

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith(AppPaths.LOGIN)
    })
    expect(onChanged).not.toHaveBeenCalled()
    expect(notify.notifySuccess).toHaveBeenCalledWith({
      title: 'Password changed. Log in with your new password.',
    })
  })
})
