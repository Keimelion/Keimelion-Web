const DIGITS_ON_A_REEL = 10
const FIRST_COLUMN_FLIPS = 7
const EXTRA_FLIPS_PER_COLUMN = 5

export function buildFlapSequence(digit: number, column: number): readonly number[] {
  const flipCount = FIRST_COLUMN_FLIPS + column * EXTRA_FLIPS_PER_COLUMN
  const firstDigit = digit - flipCount
  return Array.from({ length: flipCount + 1 }, (_, step) => wrapDigit(firstDigit + step))
}

function wrapDigit(value: number): number {
  return ((value % DIGITS_ON_A_REEL) + DIGITS_ON_A_REEL) % DIGITS_ON_A_REEL
}
