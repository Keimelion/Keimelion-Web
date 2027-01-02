import type { Locator, Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListsCreateResponseInput,
  ListsGetResponseInput,
  ListsGetItemsResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID, OCCASION_TYPES_RESPONSE } from './support/api-fixtures'
import { COLOR_SCHEMES, DESKTOP_VIEWPORT, VIEWPORT_BY_THEME } from './support/displays'
import type { MockApi } from './support/mock-api'
import { signIn } from './support/sign-in'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsGetResponseInput['list']

const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_NO_CONTENT = 204
const HTTP_BAD_REQUEST = 400
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const LIST_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
const SLUG = 'k7mr2xq9'
const TITLE = 'Ben turns 6'
const LIST_ROUTE = `GET /v1/lists/${LIST_ID}`
const CREATE_ROUTE = 'POST /v1/lists'
const UPDATE_ROUTE = `PATCH /v1/lists/${LIST_ID}`
const DELETE_ROUTE = `DELETE /v1/lists/${LIST_ID}`
const ITEMS_ROUTE = `GET /v1/lists/${LIST_ID}/items`

const BIRTHDAY_TYPE_ID = OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'birthday')?.id ?? null

const LIST: ListFixture = {
  id: LIST_ID,
  title: TITLE,
  slug: SLUG,
  description: null,
  visibility: 'private',
  occasionTypeId: BIRTHDAY_TYPE_ID,
  eventDate: null,
  coverImage: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  personalNote: null,
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const DESCRIPTION_LINES = Array.from({ length: 12 }, (_, index) => `Line ${String(index + 1)}`)
const LONG_DESCRIPTION = DESCRIPTION_LINES.join('\n')

const NO_ITEMS: ListsGetItemsResponseInput = { items: [] }

const TITLE_REJECTED_BODY: ApiErrorBodyInput = {
  message: 'Validation failed',
  code: 'BAD_REQUEST',
  metadata: { issues: [{ path: 'title', message: 'Invalid', code: 'custom' }] },
}

function respondWithEditor(api: MockApi, list: ListFixture): void {
  api.respond(LIST_ROUTE, { status: HTTP_OK, body: { list } satisfies ListsGetResponseInput })
  api.respond(ITEMS_ROUTE, { status: HTTP_OK, body: NO_ITEMS })
}

function listForm(page: Page, name: string): ReturnType<Page['getByRole']> {
  return page.getByRole('dialog', { name })
}

async function expectWholeTextVisible(field: Locator): Promise<void> {
  const hiddenHeight = await field.evaluate(
    (element) => element.scrollHeight - element.clientHeight,
  )
  expect(hiddenHeight).toBeLessThanOrEqual(0)
}

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`a new list is created, then lands in the editor at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      await page.goto('/lists/new')

      const form = listForm(page, 'New list')
      await expect(form.getByRole('radio', { name: 'Birthday' })).toBeVisible()
      await expect(form.getByText('No date, no countdown. You can add it later.')).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await form.getByRole('textbox', { name: 'Name' }).fill(TITLE)
      await form.getByRole('radio', { name: 'Birthday' }).click()
      await expect(form.getByText(TITLE)).toBeVisible()
      await expectNoAccessibilityViolations(page)

      api.respond(CREATE_ROUTE, {
        status: HTTP_CREATED,
        body: { list: LIST } satisfies ListsCreateResponseInput,
      })
      respondWithEditor(api, LIST)
      await form.getByRole('button', { name: 'Create the list', exact: true }).click()

      await expect(page.getByRole('heading', { level: 1, name: TITLE })).toBeVisible()
      await expect(page).toHaveURL(`/lists/${LIST_ID}`)
    })
  })
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT })

  test('a missing name and a name the API rejects are both shown inline', async ({
    page,
    api,
    consoleErrors,
  }) => {
    await page.goto('/lists/new')
    const form = listForm(page, 'New list')

    await form.getByRole('button', { name: 'Create the list' }).click()
    await expect(form.getByText('Give your list a name.')).toBeVisible()

    api.respond(CREATE_ROUTE, { status: HTTP_BAD_REQUEST, body: TITLE_REJECTED_BODY })
    await form.getByRole('textbox', { name: 'Name' }).fill(TITLE)
    await form.getByRole('button', { name: 'Create the list' }).click()
    await expect(form.getByText("This name can't be used. Try another one.")).toBeVisible()
    expect(consoleErrors.every((message) => message.includes('status of 400'))).toBe(true)
    consoleErrors.length = 0
  })

  test('Cancel goes back to my lists', async ({ page }) => {
    await page.goto('/lists/new')

    await listForm(page, 'New list').getByRole('button', { name: 'Cancel' }).click()
    await expect(page).toHaveURL('/lists')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('the title is edited in place, the settings save the list, and Delete asks first', async ({
    page,
    api,
  }) => {
    respondWithEditor(api, LIST)
    await page.goto(`/lists/${LIST_ID}`)

    const inlineTitle = { ...LIST, title: 'Ben is six' }
    api.respond(UPDATE_ROUTE, { status: HTTP_OK, body: { list: inlineTitle } })
    await page.getByRole('heading', { level: 1 }).getByRole('button', { name: TITLE }).click()
    await page.getByRole('textbox', { name: 'Edit the name of the list' }).fill(inlineTitle.title)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1, name: inlineTitle.title })).toBeVisible()
    await expectNoAccessibilityViolations(page)

    await page.getByRole('button', { name: 'Edit the list details' }).click()
    const form = listForm(page, 'Edit list')
    await expect(form.getByRole('textbox', { name: 'Name' })).toHaveValue(inlineTitle.title)
    await expect(form.getByRole('radio', { name: 'Birthday' })).toBeChecked()
    await expectNoAccessibilityViolations(page)

    const renamedList = { ...LIST, title: 'Ben turns six' }
    api.respond(UPDATE_ROUTE, { status: HTTP_OK, body: { list: renamedList } })
    await form.getByRole('textbox', { name: 'Name' }).fill(renamedList.title)
    await form.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { level: 1, name: renamedList.title })).toBeVisible()
    await expect(page.getByText('Changes saved')).toBeVisible()

    await page.getByRole('button', { name: 'Edit the list details' }).click()
    await listForm(page, 'Edit list')
      .getByRole('button', { name: /Delete this list/ })
      .click()
    const confirmation = page.getByRole('alertdialog', { name: 'Delete “Ben turns six”?' })
    await expect(confirmation).toBeVisible()
    api.respond(DELETE_ROUTE, { status: HTTP_NO_CONTENT, body: undefined })
    await confirmation.getByRole('button', { name: 'Delete the list' }).click()
    await expect(page).toHaveURL('/lists')
    await expect(page.getByText('“Ben turns six” has been deleted.')).toBeVisible()
  })
})

for (const viewport of Object.values(VIEWPORT_BY_THEME)) {
  test(`a long description fits its field and keeps its line breaks at ${String(viewport.width)} px`, async ({
    page,
    api,
  }) => {
    await page.setViewportSize(viewport)
    respondWithEditor(api, LIST)
    await page.goto(`/lists/${LIST_ID}`)

    await page.getByRole('button', { name: '+ add a description' }).click()
    const inlineField = page.getByRole('textbox', { name: 'Edit the description' })
    await inlineField.fill(LONG_DESCRIPTION)
    await expectWholeTextVisible(inlineField)

    const describedList = { ...LIST, description: LONG_DESCRIPTION }
    api.respond(UPDATE_ROUTE, { status: HTTP_OK, body: { list: describedList } })
    await page.keyboard.press('Control+Enter')
    const description = page.getByRole('button', { name: /^Line 1 / })
    await expect(description).toHaveText(LONG_DESCRIPTION, { useInnerText: true })
    expect((await description.innerText()).trim().split('\n')).toEqual(DESCRIPTION_LINES)

    await page.getByRole('button', { name: 'Edit the list details' }).click()
    const formField = listForm(page, 'Edit list').getByRole('textbox', { name: 'Description' })
    await expect(formField).toHaveValue(LONG_DESCRIPTION)
    await expectWholeTextVisible(formField)
  })
}
