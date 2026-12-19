import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const SIGNED_IN_ROLE = 'user'

const PAGES = [
  { path: '/', heading: /The list\s*you keep\./ },
  { path: '/auth/login', heading: 'Log in' },
  { path: '/auth/signup', heading: 'Create your account' },
  { path: '/auth/forgot-password', heading: 'Forgot your password?' },
  { path: '/auth/verify-email', heading: 'This link is no longer valid' },
  { path: '/auth/check-inbox', heading: 'Check your inbox' },
  { path: '/auth/reset-password', heading: 'This link has expired' },
  { path: '/invites/accept', heading: 'Join a list' },
  { path: '/dev/tokens', heading: 'Design tokens' },
  { path: '/dev/kit', heading: 'UI kit' },
]

const COLOR_SCHEMES = ['light', 'dark'] as const

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const { path, heading } of PAGES) {
      test(`${path} renders without accessibility violations`, async ({ page }) => {
        await page.goto(path)

        await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
        const hasDarkClass = await page
          .locator('html')
          .evaluate((root) => root.classList.contains('dark'))
        expect(hasDarkClass).toBe(colorScheme === 'dark')
        await expectNoAccessibilityViolations(page)
      })
    }
  })
}

test('a guest opening a signed-in page is sent to the login page', async ({ page }) => {
  await page.goto('/lists')

  await expect(page).toHaveURL('/auth/login?next=%2Flists')
})

test('a signed-in user reaches the signed-in pages', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: SESSION_COOKIE_NAME, value: SIGNED_IN_ROLE, url: baseURL ?? '' },
  ])
  await page.goto('/lists')

  await expect(page.getByRole('heading', { level: 1, name: 'My lists' })).toBeVisible()
})

test.describe('first visit from a French browser', () => {
  test.use({ locale: 'fr-FR' })

  test('renders in French from Accept-Language without a hydration mismatch', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', { level: 1, name: /La liste\s*qu'on garde/ }),
    ).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  })
})
