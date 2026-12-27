import type { BrowserContext, Locator, Page, ViewportSize } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  CollaboratorsAcceptInviteResponseInput,
  CollaboratorsCreateInviteResponseInput,
  CollaboratorsListInvitesResponseInput,
  CollaboratorsPreviewInviteResponseInput,
  CollaboratorsResendInviteResponseInput,
  ListsGetItemsResponseInput,
  ListsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID, MY_INVITES_ROUTE, OCCASION_TYPES_RESPONSE } from './support/api-fixtures'
import {
  COLOR_SCHEMES,
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  VIEWPORT_BY_THEME,
} from './support/displays'
import type { MockApi } from './support/mock-api'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsGetResponseInput['list']
type ReceivedInviteFixture = CollaboratorsPreviewInviteResponseInput['invite']
type CollaboratorFixture = CollaboratorsCreateInviteResponseInput['invite']

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const HTTP_OK = 200
const HTTP_NO_CONTENT = 204
const HTTP_CONFLICT = 409
const HTTP_GONE = 410
const HTTP_TOO_MANY_REQUESTS = 429
const MS_PER_HOUR = 60 * 60 * 1000
const MS_PER_DAY = 24 * MS_PER_HOUR
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const INVITE_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const AXEL_ID = '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091'
const INVITE_TOKEN = 'b'.repeat(64)
const TITLE = "Léa & Axel's wedding"
const CAMILLE_EMAIL = 'camille@example.com'
const LIST_ROUTE = `GET /v1/lists/${LIST_ID}`
const ITEMS_ROUTE = `GET /v1/lists/${LIST_ID}/items`
const CREATE_INVITE_ROUTE = `POST /v1/lists/${LIST_ID}/collaborators/invites`
const RESEND_INVITE_ROUTE = `POST /v1/lists/${LIST_ID}/collaborators/invites/${INVITE_ID}/resend`
const REVOKE_INVITE_ROUTE = `DELETE /v1/lists/${LIST_ID}/collaborators/invites/${INVITE_ID}`
const REMOVE_EDITOR_ROUTE = `DELETE /v1/lists/${LIST_ID}/collaborators/${AXEL_ID}`
const LEAVE_ROUTE = `DELETE /v1/lists/${LIST_ID}/collaborators/me`
const PREVIEW_ROUTE = 'POST /v1/collaborators/invites/preview'
const ACCEPT_BY_ID_ROUTE = `POST /v1/collaborators/invites/${INVITE_ID}/accept`
const DECLINE_BY_ID_ROUTE = `POST /v1/collaborators/invites/${INVITE_ID}/decline`

const LEA = { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null }
const AXEL = { id: AXEL_ID, email: 'axel@example.com', username: 'Axel', avatar: null }

const OWNER_LIST: ListFixture = {
  id: LIST_ID,
  title: TITLE,
  slug: 'lea-axel-wedding',
  description: null,
  visibility: 'public',
  occasionTypeId: OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'wedding')?.id ?? null,
  eventDate: null,
  coverImage: null,
  owner: LEA,
  collaborators: [],
  tags: [],
  personalNote: null,
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const PENDING_LIST: ListFixture = {
  ...OWNER_LIST,
  collaborators: [
    {
      inviteId: INVITE_ID,
      user: null,
      invitedEmail: CAMILLE_EMAIL,
      status: 'pending',
      role: 'editor',
      expiresAt: new Date(Date.now() + 6 * MS_PER_DAY + MS_PER_HOUR).toISOString(),
    },
  ],
}

const EXPIRED_LIST: ListFixture = {
  ...OWNER_LIST,
  collaborators: [
    {
      inviteId: INVITE_ID,
      user: null,
      invitedEmail: CAMILLE_EMAIL,
      status: 'expired',
      role: 'editor',
      expiresAt: new Date(Date.now() - MS_PER_HOUR).toISOString(),
    },
  ],
}

const EDITOR_LIST: ListFixture = {
  ...OWNER_LIST,
  collaborators: [
    {
      inviteId: null,
      user: AXEL,
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
  ],
}

const SHARED_WITH_ME_LIST: ListFixture = {
  ...OWNER_LIST,
  owner: AXEL,
  collaborators: [
    {
      inviteId: null,
      user: LEA,
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
  ],
}

const PENDING_COLLABORATOR: CollaboratorFixture = {
  id: INVITE_ID,
  listId: LIST_ID,
  user: null,
  invitedEmail: CAMILLE_EMAIL,
  inviteStatus: 'pending',
  role: 'editor',
  acceptedAt: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const RECEIVED_INVITE: ReceivedInviteFixture = {
  id: INVITE_ID,
  list: { id: LIST_ID, title: TITLE, occasionTypeId: OWNER_LIST.occasionTypeId },
  inviter: { id: AXEL_ID, username: 'Axel', avatar: null },
  invitedEmail: 'lea@example.com',
  role: 'editor',
  createdAt: new Date(Date.now() - MS_PER_DAY).toISOString(),
  expiresAt: new Date(Date.now() + 6 * MS_PER_DAY).toISOString(),
}

function errorBody(code: string, metadata: Record<string, unknown> = {}): ApiErrorBodyInput {
  return { message: code, code, metadata }
}

function respondWithList(api: MockApi, list: ListFixture): void {
  api.respond(LIST_ROUTE, { status: HTTP_OK, body: { list } satisfies ListsGetResponseInput })
  api.respond(ITEMS_ROUTE, {
    status: HTTP_OK,
    body: { items: [] } satisfies ListsGetItemsResponseInput,
  })
}

function respondWithInvites(api: MockApi, invites: ReceivedInviteFixture[]): void {
  api.respond(MY_INVITES_ROUTE, {
    status: HTTP_OK,
    body: {
      items: invites,
      pagination: { page: 1, limit: 20, total: invites.length, totalPages: 1 },
    } satisfies CollaboratorsListInvitesResponseInput,
  })
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
}

async function openSharePanel(page: Page, viewport: ViewportSize): Promise<Locator> {
  if (viewport.width >= DESKTOP_VIEWPORT.width) {
    return page.getByRole('complementary', { name: 'Share' })
  }
  await page.getByRole('button', { name: 'Share', exact: true }).click()
  return page.getByRole('dialog', { name: 'Share your list' })
}

function expectOnlyFailedResourceErrors(consoleErrors: string[]): void {
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the owner invites an editor from the share panel, then resends at 1440 px', async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await signIn(context, baseURL)
      respondWithList(api, OWNER_LIST)
      await page.goto(`/lists/${LIST_ID}`)

      const panel = page.getByRole('complementary', { name: 'Share' })
      const members = panel.getByRole('list', { name: 'Members' })
      await expect(members.getByRole('listitem')).toHaveText([/Léa \(you\).*owner/])
      await expectNoAccessibilityViolations(page)

      respondWithList(api, PENDING_LIST)
      api.respond(CREATE_INVITE_ROUTE, {
        status: HTTP_OK,
        body: { invite: PENDING_COLLABORATOR } satisfies CollaboratorsCreateInviteResponseInput,
      })
      await panel.getByRole('textbox', { name: 'Invite an editor' }).fill(CAMILLE_EMAIL)
      await panel.getByRole('button', { name: 'Invite', exact: true }).click()

      await expect(page.getByText(`Invitation sent to ${CAMILLE_EMAIL}`)).toBeVisible()
      await expect(members.getByRole('listitem')).toHaveCount(2)
      await expect(members.getByRole('listitem').nth(1)).toContainText('pending')
      await expect(panel.getByText(/A list has one editor at a time/)).toBeVisible()

      api.respond(RESEND_INVITE_ROUTE, {
        status: HTTP_OK,
        body: { invite: PENDING_COLLABORATOR } satisfies CollaboratorsResendInviteResponseInput,
      })
      await panel.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }).click()
      await page.getByRole('menuitem', { name: 'Send the invitation again' }).click()
      await expect(
        page.getByText('The link from the previous email no longer works.'),
      ).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test('the owner removes an editor from the share sheet at 390 px', async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await signIn(context, baseURL)
      respondWithList(api, EDITOR_LIST)
      await page.goto(`/lists/${LIST_ID}`)

      await page.getByRole('button', { name: 'Share', exact: true }).click()
      const sheet = page.getByRole('dialog', { name: 'Share your list' })
      await expect(sheet.getByRole('list', { name: 'Members' }).getByRole('listitem')).toHaveCount(
        2,
      )
      await expectNoAccessibilityViolations(page)

      api.respond(REMOVE_EDITOR_ROUTE, { status: HTTP_NO_CONTENT, body: null })
      respondWithList(api, OWNER_LIST)
      await sheet.getByRole('button', { name: 'Options for Axel' }).click()
      await page.getByRole('menuitem', { name: 'Remove from the list' }).click()
      const confirm = page.getByRole('alertdialog', { name: 'Remove Axel from this list?' })
      await expectNoAccessibilityViolations(page)
      await confirm.getByRole('button', { name: 'Remove' }).click()

      await expect(page.getByText('Axel can no longer edit this list')).toBeVisible()
      await expect.poll(() => api.handledRequests.includes(REMOVE_EDITOR_ROUTE)).toBe(true)
    })

    test('an editor leaves the list from the … menu at 390 px', async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await signIn(context, baseURL)
      respondWithList(api, SHARED_WITH_ME_LIST)
      api.respond(LEAVE_ROUTE, { status: HTTP_NO_CONTENT, body: null })
      await page.goto(`/lists/${LIST_ID}`)

      await page.getByRole('button', { name: 'Edit the list details' }).click()
      await page.getByRole('button', { name: /Leave this list/ }).click()
      const confirm = page.getByRole('alertdialog', { name: `Leave “${TITLE}”?` })
      await expectNoAccessibilityViolations(page)
      await confirm.getByRole('button', { name: 'Leave the list' }).click()

      await expect(page).toHaveURL('/lists')
      await expect(page.getByText(`You left “${TITLE}”`)).toBeVisible()
    })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`the owner sees an expired invitation and resends it at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await page.setViewportSize(viewport)
      await signIn(context, baseURL)
      respondWithList(api, EXPIRED_LIST)
      await page.goto(`/lists/${LIST_ID}`)

      const panel = await openSharePanel(page, viewport)
      const invite = panel.getByRole('list', { name: 'Members' }).getByRole('listitem').nth(1)
      await expect(invite).toContainText('invited · the link has expired')
      await expect(invite).toContainText('expired')
      await expect(panel.getByRole('textbox', { name: 'Invite an editor' })).toBeVisible()
      await expectNoAccessibilityViolations(page)

      api.respond(RESEND_INVITE_ROUTE, {
        status: HTTP_OK,
        body: { invite: PENDING_COLLABORATOR } satisfies CollaboratorsResendInviteResponseInput,
      })
      respondWithList(api, PENDING_LIST)
      await panel.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }).click()
      await page.getByRole('menuitem', { name: 'Send the invitation again' }).click()

      await expect(page.getByText(`Invitation sent again to ${CAMILLE_EMAIL}`)).toBeVisible()
      await expect(
        page.getByText('The link from the previous email no longer works.'),
      ).toBeVisible()
      await expect(invite).toContainText('invited · expires in 6 days')
      await expect(panel.getByText(/A list has one editor at a time/)).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`a visitor opens an invitation, then signs up first at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      api.respond(PREVIEW_ROUTE, {
        status: HTTP_OK,
        body: { invite: RECEIVED_INVITE } satisfies CollaboratorsPreviewInviteResponseInput,
      })
      await page.goto(`/invites/accept#token=${INVITE_TOKEN}`)

      await expect(page.getByRole('heading', { level: 1, name: "Join Axel's list" })).toBeVisible()
      const card = page.getByRole('region', { name: TITLE })
      await expect(card).toContainText('Axel invited you to edit')
      await expect(card).toContainText('Wedding')
      await expect(page).toHaveURL('/invites/accept')
      await expectNoAccessibilityViolations(page)

      await page.getByRole('link', { name: 'Accept and open the list' }).click()
      await expect(page).toHaveURL('/auth/signup?next=%2Finvites%2Faccept')
      await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('lea@example.com')
    })

    for (const [code, status, title] of [
      ['COLLAB_INVITE_EXPIRED', HTTP_GONE, 'This invitation has expired'],
      ['COLLAB_INVITE_ALREADY_RESOLVED', HTTP_CONFLICT, 'This invitation was already answered'],
    ] as const) {
      test(`an invitation link answers ${code} with a clear message`, async ({
        page,
        api,
        consoleErrors,
      }) => {
        await page.setViewportSize(MOBILE_VIEWPORT)
        api.respond(PREVIEW_ROUTE, { status, body: errorBody(code) })
        await page.goto(`/invites/accept#token=${INVITE_TOKEN}`)

        await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible()
        await expect(page.getByRole('link', { name: 'Back to Keimêlion' })).toBeVisible()
        await expectNoAccessibilityViolations(page)
        expectOnlyFailedResourceErrors(consoleErrors)
      })
    }

    test('My lists › Invitations accepts an invitation and opens the list at 390 px', async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await signIn(context, baseURL)
      respondWithInvites(api, [RECEIVED_INVITE])
      await page.goto('/lists')

      const card = page.getByRole('main').getByRole('article').filter({ hasText: TITLE })
      await expect(card).toContainText("you're invited!")
      await expect(card).toContainText('Axel would like to prepare it with you')
      await expect(card.getByText(/RSVP by/)).toBeHidden()
      await expectNoAccessibilityViolations(page)

      api.respond(ACCEPT_BY_ID_ROUTE, {
        status: HTTP_OK,
        body: {
          invite: { ...PENDING_COLLABORATOR, inviteStatus: 'accepted', user: LEA },
        } satisfies CollaboratorsAcceptInviteResponseInput,
      })
      respondWithList(api, SHARED_WITH_ME_LIST)
      respondWithInvites(api, [])
      await card.getByRole('button', { name: `Accept the invitation to ${TITLE}` }).click()

      await expect(page).toHaveURL(`/lists/${LIST_ID}`)
      await expect(page.getByText(`You joined “${TITLE}”`)).toBeVisible()
    })
  })
}

test('My lists › Invitations declines an invitation at 1440 px', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await signIn(context, baseURL)
  respondWithInvites(api, [RECEIVED_INVITE])
  await page.goto('/lists')

  const card = page.getByRole('main').getByRole('article').filter({ hasText: TITLE })
  await expect(card).toContainText("you're invited!")
  const landscapeMainGroup = page.locator('.season-landscape .mn')
  await expect(page.locator('.season-landscape svg')).toBeVisible()
  await expect(landscapeMainGroup).toHaveCount(0)
  api.respond(DECLINE_BY_ID_ROUTE, { status: HTTP_NO_CONTENT, body: null })
  respondWithInvites(api, [])
  await card.getByRole('button', { name: 'Decline' }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Decline the invitation?' })
  await expect(dialog).toBeVisible()
  await expectNoAccessibilityViolations(page, '[role="alertdialog"]')
  await dialog.getByRole('button', { name: 'Decline' }).click()

  await expect(page.getByText(`Invitation to “${TITLE}” declined`)).toBeVisible()
  await expect(card).toHaveCount(0)
  await expect(landscapeMainGroup.first()).toBeAttached()
  await expectNoAccessibilityViolations(page)
})

test('resending too soon tells the owner how long to wait', async ({
  page,
  context,
  baseURL,
  api,
  consoleErrors,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await signIn(context, baseURL)
  respondWithList(api, PENDING_LIST)
  api.respond(RESEND_INVITE_ROUTE, {
    status: HTTP_TOO_MANY_REQUESTS,
    body: errorBody('COLLAB_INVITE_RESEND_TOO_SOON', { retryAfterSeconds: 540 }),
  })
  await page.goto(`/lists/${LIST_ID}`)

  const panel = page.getByRole('complementary', { name: 'Share' })
  await panel.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }).click()
  await page.getByRole('menuitem', { name: 'Send the invitation again' }).click()

  await expect(page.getByText('You can send it again in 9 minutes.')).toBeVisible()
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('resending an expired invitation while the seat is taken says why', async ({
  page,
  context,
  baseURL,
  api,
  consoleErrors,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await signIn(context, baseURL)
  respondWithList(api, EXPIRED_LIST)
  api.respond(RESEND_INVITE_ROUTE, {
    status: HTTP_CONFLICT,
    body: errorBody('COLLAB_ALREADY_MEMBER'),
  })
  await page.goto(`/lists/${LIST_ID}`)

  const panel = page.getByRole('complementary', { name: 'Share' })
  await panel.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }).click()
  await page.getByRole('menuitem', { name: 'Send the invitation again' }).click()

  await expect(
    page.getByText(/Someone else is already editing this list or has a pending invitation/),
  ).toBeVisible()
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('withdrawing a pending invitation frees the editor seat', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await signIn(context, baseURL)
  respondWithList(api, PENDING_LIST)
  await page.goto(`/lists/${LIST_ID}`)

  const panel = page.getByRole('complementary', { name: 'Share' })
  const options = panel.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` })
  await expect(options).toBeVisible()
  api.respond(REVOKE_INVITE_ROUTE, { status: HTTP_NO_CONTENT, body: null })
  respondWithList(api, OWNER_LIST)
  await options.click()
  await page.getByRole('menuitem', { name: 'Withdraw the invitation' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Withdraw' }).click()

  await expect(page.getByText('Invitation withdrawn')).toBeVisible()
  await expect(panel.getByRole('textbox', { name: 'Invite an editor' })).toBeVisible()
})

test.describe('in French', () => {
  test.use({ locale: 'fr-FR' })

  test('the invitation page and the invitations read in French', async ({
    page,
    context,
    baseURL,
    api,
  }) => {
    await page.setViewportSize(MOBILE_VIEWPORT)
    api.respond(PREVIEW_ROUTE, {
      status: HTTP_OK,
      body: { invite: RECEIVED_INVITE } satisfies CollaboratorsPreviewInviteResponseInput,
    })
    await page.goto(`/invites/accept#token=${INVITE_TOKEN}`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Rejoindre Axel sur sa liste' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Accepter et ouvrir la liste' })).toBeVisible()

    await signIn(context, baseURL)
    respondWithInvites(api, [RECEIVED_INVITE])
    await page.goto('/lists')
    await expect(page.getByRole('main').getByRole('article')).toContainText(
      'Axel aimerait la préparer avec vous',
    )
    await expectNoAccessibilityViolations(page)
  })
})
