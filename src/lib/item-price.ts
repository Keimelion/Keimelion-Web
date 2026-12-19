export interface ItemPrice {
  amount: number
  currency: string
}

export interface PricedSource {
  price: string | null
  currency: string
}

export function getCheapestSourcePrice(sources: readonly PricedSource[]): ItemPrice | null {
  return sources.reduce<ItemPrice | null>((cheapest, source) => {
    if (source.price === null) return cheapest
    const amount = Number(source.price)
    if (!Number.isFinite(amount)) return cheapest
    if (cheapest === null) return { amount, currency: source.currency }
    if (source.currency !== cheapest.currency || cheapest.amount <= amount) return cheapest
    return { amount, currency: source.currency }
  }, null)
}
