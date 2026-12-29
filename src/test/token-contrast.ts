import { readFileSync } from 'node:fs'

const TOKENS = readFileSync('src/styles/tokens.css', 'utf8')
const NIGHT_START = TOKENS.indexOf('\n.dark')
export const DAY_TOKENS = readTokens(TOKENS.slice(0, NIGHT_START))
export const NIGHT_TOKENS = new Map([...DAY_TOKENS, ...readTokens(TOKENS.slice(NIGHT_START))])

function readTokens(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value]),
  )
}

function resolveColor(tokens: ReadonlyMap<string, string>, name: string): string {
  const value = tokens.get(name) ?? ''
  const reference = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  return reference === undefined ? value : resolveColor(tokens, reference)
}

function luminance(hexColor: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrast(
  tokens: ReadonlyMap<string, string>,
  first: string,
  second: string,
): number {
  const [darker = 0, lighter = 0] = [first, second]
    .map((name) => luminance(resolveColor(tokens, name)))
    .sort((left, right) => left - right)
  return (lighter + 0.05) / (darker + 0.05)
}
