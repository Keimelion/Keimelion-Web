import type { MessageId } from '@/lib/i18n/messages'

export const BoardThemes = {
  LIGHT: 'light',
  DARK: 'dark',
} as const

export type BoardTheme = (typeof BoardThemes)[keyof typeof BoardThemes]

export const BOARD_THEME_TITLE_IDS: Readonly<Record<BoardTheme, MessageId>> = {
  [BoardThemes.LIGHT]: 'dev.tokens.day',
  [BoardThemes.DARK]: 'dev.tokens.night',
}

interface ColorToken {
  name: string
  utility: string
  swatchClassName: string
}

export const COLOR_TOKENS: readonly ColorToken[] = [
  { name: 'surface', utility: 'bg-surface', swatchClassName: 'bg-surface' },
  { name: 'raised', utility: 'bg-raised', swatchClassName: 'bg-raised' },
  { name: 'sunken', utility: 'bg-sunken', swatchClassName: 'bg-sunken' },
  {
    name: 'photo-surface',
    utility: 'bg-photo-surface',
    swatchClassName: 'bg-photo-surface',
  },
  { name: 'rule', utility: 'border-rule', swatchClassName: 'bg-rule' },
  { name: 'rule-strong', utility: 'border-rule-strong', swatchClassName: 'bg-rule-strong' },
  { name: 'ink', utility: 'text-ink', swatchClassName: 'bg-ink' },
  { name: 'muted', utility: 'text-muted-foreground', swatchClassName: 'bg-muted-foreground' },
  { name: 'brand', utility: 'bg-brand', swatchClassName: 'bg-brand' },
  { name: 'brand-deep', utility: 'bg-brand-deep', swatchClassName: 'bg-brand-deep' },
  { name: 'brand-soft', utility: 'bg-brand-soft', swatchClassName: 'bg-brand-soft' },
  { name: 'on-brand-soft', utility: 'text-on-brand-soft', swatchClassName: 'bg-on-brand-soft' },
  { name: 'hand', utility: 'text-hand', swatchClassName: 'bg-hand' },
  { name: 'hand-on-paper', utility: 'text-hand-on-paper', swatchClassName: 'bg-hand-on-paper' },
  { name: 'danger', utility: 'bg-danger', swatchClassName: 'bg-danger' },
  { name: 'danger-deep', utility: 'bg-danger-deep', swatchClassName: 'bg-danger-deep' },
  { name: 'warning', utility: 'bg-warning', swatchClassName: 'bg-warning' },
  { name: 'success', utility: 'bg-success', swatchClassName: 'bg-success' },
  { name: 'danger-soft', utility: 'bg-danger-soft', swatchClassName: 'bg-danger-soft' },
  { name: 'warning-soft', utility: 'bg-warning-soft', swatchClassName: 'bg-warning-soft' },
  { name: 'success-soft', utility: 'bg-success-soft', swatchClassName: 'bg-success-soft' },
  { name: 'focus', utility: 'ring-focus', swatchClassName: 'bg-focus' },
  { name: 'on-brand', utility: 'text-on-brand', swatchClassName: 'bg-on-brand' },
  { name: 'on-danger', utility: 'text-on-danger', swatchClassName: 'bg-on-danger' },
  { name: 'on-warning', utility: 'text-on-warning', swatchClassName: 'bg-on-warning' },
  { name: 'on-success', utility: 'text-on-success', swatchClassName: 'bg-on-success' },
  { name: 'inverse', utility: 'bg-inverse', swatchClassName: 'bg-inverse' },
  { name: 'on-inverse', utility: 'text-on-inverse', swatchClassName: 'bg-on-inverse' },
  { name: 'gift-ribbon', utility: 'bg-gift-ribbon', swatchClassName: 'bg-gift-ribbon' },
  { name: 'field', utility: 'bg-field', swatchClassName: 'bg-field' },
  { name: 'provider-button', utility: 'bg-provider-button', swatchClassName: 'bg-provider-button' },
  {
    name: 'provider-button-rule',
    utility: 'border-provider-button-rule',
    swatchClassName: 'bg-provider-button-rule',
  },
  {
    name: 'on-provider-button',
    utility: 'text-on-provider-button',
    swatchClassName: 'bg-on-provider-button',
  },
]

export const CATEGORY_TOKENS: readonly ColorToken[] = [
  { name: 'category-all', utility: 'bg-category-all', swatchClassName: 'bg-category-all' },
  {
    name: 'category-all-stage',
    utility: 'bg-category-all-stage',
    swatchClassName: 'bg-category-all-stage',
  },
  { name: 'category-home', utility: 'bg-category-home', swatchClassName: 'bg-category-home' },
  {
    name: 'category-home-stage',
    utility: 'bg-category-home-stage',
    swatchClassName: 'bg-category-home-stage',
  },
  {
    name: 'category-kitchen',
    utility: 'bg-category-kitchen',
    swatchClassName: 'bg-category-kitchen',
  },
  {
    name: 'category-kitchen-stage',
    utility: 'bg-category-kitchen-stage',
    swatchClassName: 'bg-category-kitchen-stage',
  },
  { name: 'category-games', utility: 'bg-category-games', swatchClassName: 'bg-category-games' },
  {
    name: 'category-games-stage',
    utility: 'bg-category-games-stage',
    swatchClassName: 'bg-category-games-stage',
  },
  {
    name: 'category-electronics',
    utility: 'bg-category-electronics',
    swatchClassName: 'bg-category-electronics',
  },
  {
    name: 'category-electronics-stage',
    utility: 'bg-category-electronics-stage',
    swatchClassName: 'bg-category-electronics-stage',
  },
  { name: 'category-books', utility: 'bg-category-books', swatchClassName: 'bg-category-books' },
  {
    name: 'category-books-stage',
    utility: 'bg-category-books-stage',
    swatchClassName: 'bg-category-books-stage',
  },
  {
    name: 'category-fashion',
    utility: 'bg-category-fashion',
    swatchClassName: 'bg-category-fashion',
  },
  {
    name: 'category-fashion-stage',
    utility: 'bg-category-fashion-stage',
    swatchClassName: 'bg-category-fashion-stage',
  },
  { name: 'category-beauty', utility: 'bg-category-beauty', swatchClassName: 'bg-category-beauty' },
  {
    name: 'category-beauty-stage',
    utility: 'bg-category-beauty-stage',
    swatchClassName: 'bg-category-beauty-stage',
  },
  { name: 'category-sport', utility: 'bg-category-sport', swatchClassName: 'bg-category-sport' },
  {
    name: 'category-sport-stage',
    utility: 'bg-category-sport-stage',
    swatchClassName: 'bg-category-sport-stage',
  },
  { name: 'category-travel', utility: 'bg-category-travel', swatchClassName: 'bg-category-travel' },
  {
    name: 'category-travel-stage',
    utility: 'bg-category-travel-stage',
    swatchClassName: 'bg-category-travel-stage',
  },
  {
    name: 'category-neutral',
    utility: 'bg-category-neutral',
    swatchClassName: 'bg-category-neutral',
  },
  {
    name: 'category-neutral-stage',
    utility: 'bg-category-neutral-stage',
    swatchClassName: 'bg-category-neutral-stage',
  },
  {
    name: 'category-accent',
    utility: 'text-category-accent',
    swatchClassName: 'bg-category-accent',
  },
]

interface ColorPairing {
  name: string
  className: string
}

export const COLOR_PAIRINGS: readonly ColorPairing[] = [
  { name: 'ink / surface', className: 'bg-surface text-ink' },
  { name: 'muted / surface', className: 'bg-surface text-muted-foreground' },
  { name: 'ink / sunken', className: 'bg-sunken text-ink' },
  { name: 'on-brand / brand', className: 'bg-brand text-on-brand' },
  { name: 'on-brand-soft / brand-soft', className: 'bg-brand-soft text-on-brand-soft' },
  { name: 'on-danger / danger', className: 'bg-danger text-on-danger' },
  { name: 'on-success / success', className: 'bg-success text-on-success' },
  { name: 'on-warning / warning', className: 'bg-warning text-on-warning' },
  { name: 'on-inverse / inverse', className: 'bg-inverse text-on-inverse' },
  { name: 'danger / danger-soft', className: 'bg-danger-soft text-danger' },
  { name: 'warning / warning-soft', className: 'bg-warning-soft text-warning' },
  { name: 'success / success-soft', className: 'bg-success-soft text-success' },
  { name: 'brand / raised', className: 'bg-raised text-brand' },
  { name: 'danger / raised', className: 'bg-raised text-danger' },
  { name: 'success / raised', className: 'bg-raised text-success' },
  { name: 'focus / raised', className: 'bg-raised text-focus' },
]

interface TypeStyle {
  name: string
  spec: string
  className: string
}

export const TYPE_SCALE: readonly TypeStyle[] = [
  {
    name: 'display-xl',
    spec: 'Bricolage Grotesque 800 · 52/56 · −0.035em',
    className: 'font-display text-display-xl',
  },
  {
    name: 'display-m',
    spec: 'Bricolage Grotesque 800 · 32/36 · −0.035em',
    className: 'font-display text-display-m',
  },
  {
    name: 'title',
    spec: 'Bricolage Grotesque 800 · 20/24 · −0.035em',
    className: 'font-display text-title',
  },
  { name: 'body', spec: 'DM Sans 400 · 16/24', className: 'font-sans text-body' },
  { name: 'small', spec: 'DM Sans 400 · 13/18', className: 'font-sans text-small' },
  {
    name: 'label',
    spec: 'DM Mono 500 · 12/16 · +0.1em · caps',
    className: 'font-mono text-label uppercase',
  },
  { name: 'kicker', spec: 'Caveat 600 · 28/28', className: 'font-hand text-kicker text-hand' },
]

interface RadiusToken {
  name: string
  size: string
  className: string
}

export const RADII: readonly RadiusToken[] = [
  { name: 'card', size: '22', className: 'rounded-card' },
  { name: 'sheet', size: '28 · top', className: 'rounded-t-sheet' },
  { name: 'field', size: '16', className: 'rounded-field' },
  { name: 'thumb', size: '16', className: 'rounded-thumb' },
  { name: 'pill', size: '999', className: 'rounded-pill' },
]
