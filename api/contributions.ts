import { buildCalendar } from './_contributions.js'

/**
 * GET /api/contributions — live, merged GitHub contribution calendar.
 * Cached at Vercel's edge for an hour, then refreshed in the background,
 * so new commits appear on the site without a redeploy.
 */
export async function GET() {
  try {
    const calendar = await buildCalendar()
    return Response.json(calendar, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 502, headers: { 'Cache-Control': 'no-store' } })
  }
}
