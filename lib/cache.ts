import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'
import type { SearchParams } from '@/lib/schemas/search'

export const redis = Redis.fromEnv()

// 5 searches per minute per user (RULE API-2)
export const searchRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  prefix: 'rl:search',
})

// 50 saves per hour for extension API keys
export const extensionRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(50, '1 h'),
  prefix: 'rl:extension',
})

// 10 auth attempts per 10 minutes (abuse prevention)
export const authRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '10 m'),
  prefix: 'rl:auth',
})

export function buildCacheKey(f: Pick<SearchParams, 'industry' | 'country' | 'jobTitles' | 'sources'>): string {
  return `leads:${JSON.stringify({
    industry: [...f.industry].sort(),
    country: [...f.country].sort(),
    jobTitles: [...f.jobTitles].sort(),
    sources: [...f.sources].sort(),
  })}`
}
