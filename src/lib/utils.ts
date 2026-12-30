export function formatCount(value: number): string {
  const number = Number(value) || 0
  if (number >= 10000) {
    return `${(number / 10000).toFixed(1).replace(/\.0$/, '')}万`
  }
  return String(number)
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}
