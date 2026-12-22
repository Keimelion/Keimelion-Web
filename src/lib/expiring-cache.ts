interface CacheEntry<Value> {
  value: Promise<Value>
  expiresAt: number
}

export interface ExpiringCache<Value> {
  resolve: (key: string, load: () => Promise<Value>) => Promise<Value>
}

export function createExpiringCache<Value>(ttlMs: number): ExpiringCache<Value> {
  const entries = new Map<string, CacheEntry<Value>>()

  const loadAndKeep = async (key: string, load: () => Promise<Value>): Promise<Value> => {
    const entry: CacheEntry<Value> = { value: load(), expiresAt: Date.now() + ttlMs }
    entries.set(key, entry)
    try {
      return await entry.value
    } catch (error) {
      if (entries.get(key) === entry) entries.delete(key)
      throw error
    }
  }

  return {
    resolve: (key, load) => {
      const entry = entries.get(key)
      if (entry !== undefined && entry.expiresAt > Date.now()) return entry.value
      return loadAndKeep(key, load)
    },
  }
}
