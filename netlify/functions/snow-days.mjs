import { refreshSnowDays } from '../lib/store.mjs'

export default async (_req, context) => {
  const result = await refreshSnowDays(context)
  return Response.json(result, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=600',
    },
  })
}

export const config = { path: '/api/snow-days' }
