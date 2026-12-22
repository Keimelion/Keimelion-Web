import { describe, expect, it } from 'vitest'
import { AppPaths } from '@/lib/app-paths'
import { isLocalizedPath, localizePath, readPathLocale, stripPathLocale } from './localized-path'

describe('readPathLocale', () => {
  it.each([
    ['/fr', 'fr'],
    ['/en/browse', 'en'],
    ['/', null],
    ['/france', null],
    ['/de/browse', null],
    [null, null],
  ])('reads the language of %s as %s', (pathname, locale) => {
    expect(readPathLocale(pathname)).toBe(locale)
  })
})

describe('stripPathLocale', () => {
  it.each([
    ['/fr', '/'],
    ['/en/browse', '/browse'],
    ['/lists/42', '/lists/42'],
  ])('turns %s into %s', (pathname, stripped) => {
    expect(stripPathLocale(pathname)).toBe(stripped)
  })
})

describe('isLocalizedPath', () => {
  it.each([
    '/',
    '/browse',
    '/legal',
    '/inspiration',
    '/inspiration/first-year',
    '/inspiration/occasion/birth',
    '/fr',
    '/en/legal',
  ])('accepts %s', (pathname) => {
    expect(isLocalizedPath(pathname)).toBe(true)
  })

  it.each([
    '/lists',
    '/profile',
    '/auth/login',
    '/invites/accept',
    '/l/wedding',
    '/r/42',
    '/feedback',
    '/legal/imprint',
    '/inspiration/occasion/birth/more',
    AppPaths.INSPIRATION_OCCASION,
    '/fr/lists',
  ])('refuses %s', (pathname) => {
    expect(isLocalizedPath(pathname)).toBe(false)
  })
})

describe('localizePath', () => {
  it.each([
    ['/', '/fr'],
    ['/?utm_source=mail', '/fr?utm_source=mail'],
    ['/legal#cookies', '/fr/legal#cookies'],
    ['/inspiration/first-year?add=42', '/fr/inspiration/first-year?add=42'],
    ['/en/browse?q=lamp', '/fr/browse?q=lamp'],
    ['/lists/42?tab=guests', '/lists/42?tab=guests'],
    ['https://shop.example/browse', 'https://shop.example/browse'],
    ['#privacy', '#privacy'],
  ])('turns %s into %s', (path, localized) => {
    expect(localizePath(path, 'fr')).toBe(localized)
  })
})
