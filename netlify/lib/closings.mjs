// Reads WSMV's school closings list and works out which dates
// Putnam County Schools (Cookeville, TN) is closed.
export const FEED = 'https://s3.amazonaws.com/grayfilestore-wsmv/closingsData/closings_WSMV.json'

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const DAY_MS = 86400000

const toMs = (iso) => Date.parse(iso + 'T00:00:00Z')
export const addDays = (iso, n) => new Date(toMs(iso) + n * DAY_MS).toISOString().slice(0, 10)
const weekday = (iso) => new Date(toMs(iso)).getUTCDay()
const validDay = (s) => (/^\d{4}-\d{2}-\d{2}/.test(s || '') ? s.slice(0, 10) : null)

export function todayInCookeville(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now)
}

// Turns "Closed Wednesday", "Closed Through 1/29", "Closed Monday and Tuesday" into dates.
export function closedDates(record, today) {
  const status = (record.forced_status_name || '').toLowerCase()
  if (!/\bclosed\b/.test(status)) return [] // delays, early dismissals, alerts
  const comments = [record.comments_line1, record.comments_line2, record.comments_line3].join(' ')
  if (/illness|sickness|\bflu\b|covid/i.test(comments)) return []

  const posted = validDay(record.updated)
  const expires = validDay(record.expiration)
  const start = posted || today

  const onWeekday = (name) => {
    const w = DAYS.indexOf(name)
    if (!posted && expires) return addDays(expires, -((weekday(expires) - w + 7) % 7))
    return addDays(start, (w - weekday(start) + 7) % 7)
  }
  const explicit = [...status.matchAll(/\b(\d{1,2})\/(\d{1,2})\b/g)].map(([, m, d]) => {
    let iso = `${start.slice(0, 4)}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    if (iso < addDays(start, -180)) iso = `${+start.slice(0, 4) + 1}${iso.slice(4)}`
    return iso
  })
  const ofMonth = [...status.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)\b/g)].map(([, d]) => {
    for (let i = 0; i < 31; i++) if (+addDays(start, i).slice(8) === +d) return addDays(start, i)
    return start
  })
  const named = (status.match(/\b(?:sun|mon|tues|wednes|thurs|fri|satur)day\b/g) || []).map(onWeekday)
  if (/\btomorrow\b/.test(status)) named.push(addDays(start, 1))
  if (/\b(today|tonight)\b/.test(status)) named.push(start)

  const dates = explicit.length ? explicit : ofMonth.length ? ofMonth : named
  if (/\b(through|thru|until|rest of)\b/.test(status)) {
    const end = dates.length ? dates.sort().at(-1) : expires || start
    const out = []
    for (let d = start; d <= end && out.length < 14; d = addDays(d, 1)) out.push(d)
    return out
  }
  return dates.length ? dates : [start]
}

export function putnamClosedDates(feed, today) {
  const records = (Array.isArray(feed) ? feed : []).flatMap((f) => f.record || [])
  const found = records
    .filter((r) => /^putnam co(unty|\.)? school/i.test((r.forced_organization_name || '').trim()))
    .filter((r) => !r.stateName || /^(tennessee|tn)$/i.test(r.stateName))
    .flatMap((r) => closedDates(r, today))
  return [...new Set(found)].filter((d) => d >= today).sort()
}
