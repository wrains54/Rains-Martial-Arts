import { getStore } from '@netlify/blobs'
import { FEED, addDays, putnamClosedDates, todayInCookeville } from './closings.mjs'

// Closings often drop off the news list by mid-afternoon, before evening classes,
// so every date we see is saved and kept until the day has passed.
export async function refreshSnowDays(context) {
  const today = todayInCookeville()
  const production = context?.deploy?.context === 'production'
  const store = getStore({ name: production ? 'snow-days' : 'snow-days-preview', consistency: 'strong' })
  const saved = (await store.get('dates', { type: 'json' })) || []

  let live = [], feedOk = false
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`closings list returned ${res.status}`)
    live = putnamClosedDates(await res.json(), today)
    feedOk = true
  } catch (err) {
    console.error('Could not read school closings:', err.message)
  }

  const dates = [...new Set([...saved, ...live])].filter((d) => d >= today && d <= addDays(today, 21)).sort()
  if (JSON.stringify(dates) !== JSON.stringify(saved)) {
    await store.setJSON('dates', dates)
    console.log('Snow days now:', dates.join(', ') || 'none')
  }
  return { dates, feedOk }
}
