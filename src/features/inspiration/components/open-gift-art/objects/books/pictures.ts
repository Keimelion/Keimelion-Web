import { HEART_PATH } from '../../effects/glyph-paths'

export interface Picture {
  path: string
  className: string
}

export const HOUSE: Picture = { path: 'M-10 0L0-10 10 0V10H-10z', className: 'fill-brand' }
export const TREE: Picture = {
  path: 'M0-12L9 0H4L10 8H2v4h-4V8h-8L-4 0h-5z',
  className: 'fill-tint-mint',
}
export const BOAT: Picture = {
  path: 'M-11 3H11L7 10H-7zM-1-11V1H-10zM2-8L9 1H2z',
  className: 'fill-tint-sky',
}
export const FISH: Picture = {
  path: 'M-11 0c5-8 13-8 17 0l5-5v10l-5-5c-4 8-12 8-17 0z',
  className: 'fill-tint-mustard',
}
export const MOON: Picture = {
  path: 'M4-10a11 11 0 1 0 6 14a9 9 0 0 1-6-14z',
  className: 'fill-tint-mustard',
}
export const STAR: Picture = {
  path: 'M0-11l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',
  className: 'fill-tint-lilac',
}
export const MUSHROOM: Picture = {
  path: 'M-11 0a11 10 0 0 1 22 0zM-4 2h8v8h-8z',
  className: 'fill-brand',
}
export const HEART: Picture = {
  path: HEART_PATH,
  className: 'fill-tint-rose',
}
