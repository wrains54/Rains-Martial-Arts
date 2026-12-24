import { refreshSnowDays } from '../lib/store.mjs'

export default async (_req, context) => {
  await refreshSnowDays(context)
}

// Every hour on the 20s, so closings are saved even when nobody visits the site
export const config = { schedule: '20 * * * *' }
