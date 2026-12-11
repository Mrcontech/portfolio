/**
 * Live GitHub contribution calendar, merged across accounts.
 *
 * Reads GitHub's public contribution pages (no token needed), so it shows
 * whatever each profile shows publicly — including private-repo activity if
 * "Private contributions" is switched on in the profile settings.
 * Used by the Vercel function api/contributions.ts and by the Vite dev server.
 */

export const ACCOUNTS = ['Mrcontech', 'Moneyfundpros']

/** [week, day, level, count, date] — day 0 = Sunday (same shape as src/data/contributions.ts) */
export type Cell = [number, number, number, number, string]

export interface Calendar {
  weeks: number
  total: number
  start: string
  end: string
  updatedAt: string
  cells: Cell[]
  monthLabels: { label: string; week: number }[]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const iso = (d: Date) => d.toISOString().slice(0, 10)

async function fetchYear(user: string, year: number): Promise<Map<string, number>> {
  const url = `https://github.com/users/${user}/contributions?from=${year}-01-01&to=${year}-12-31`
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (portfolio contribution graph)' } })
  if (!res.ok) throw new Error(`${user} ${year}: HTTP ${res.status}`)
  const html = await res.text()

  const dateById = new Map<string, string>()
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-[\d-]+)"/g)) {
    dateById.set(m[2], m[1])
  }
  const counts = new Map<string, number>()
  for (const date of dateById.values()) counts.set(date, 0)
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(\d+) contributions?/g)) {
    const date = dateById.get(m[1])
    if (date) counts.set(date, Number(m[2]))
  }
  if (dateById.size === 0) throw new Error(`${user} ${year}: no calendar found`)
  return counts
}

/** Quartile-style levels from the merged distribution of non-zero days. */
function levelFor(count: number, t: [number, number, number]) {
  if (count === 0) return 0
  if (count <= t[0]) return 1
  if (count <= t[1]) return 2
  if (count <= t[2]) return 3
  return 4
}

export async function buildCalendar(now = new Date()): Promise<Calendar> {
  const thisYear = now.getUTCFullYear()
  const years = [thisYear - 1, thisYear]
  const maps = await Promise.all(ACCOUNTS.flatMap((u) => years.map((y) => fetchYear(u, y))))

  const merged = new Map<string, number>()
  for (const m of maps) for (const [d, c] of m) merged.set(d, (merged.get(d) ?? 0) + c)

  // Grid: from the Sunday on/before Jan 1 of last year, to today.
  const first = new Date(Date.UTC(thisYear - 1, 0, 1))
  const start = new Date(first)
  start.setUTCDate(start.getUTCDate() - start.getUTCDay())
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))

  const days: { date: string; count: number; week: number; day: number }[] = []
  for (let d = new Date(start), i = 0; d <= today; d.setUTCDate(d.getUTCDate() + 1), i++) {
    const date = iso(d)
    days.push({ date, count: merged.get(date) ?? 0, week: Math.floor(i / 7), day: d.getUTCDay() })
  }

  const nonZero = days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b)
  const q = (p: number) => nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))] ?? 1
  const thresholds: [number, number, number] = [q(0.25), q(0.5), q(0.75)]

  const monthLabels: Calendar['monthLabels'] = []
  let lastMonth = -1
  for (const d of days) {
    const month = Number(d.date.slice(5, 7)) - 1
    if (month !== lastMonth && (d.day === 0 || monthLabels.length === 0)) {
      monthLabels.push({ label: MONTHS[month], week: d.week })
      lastMonth = month
    }
  }

  return {
    weeks: days[days.length - 1].week + 1,
    total: days.reduce((s, d) => s + d.count, 0),
    start: iso(start),
    end: iso(today),
    updatedAt: now.toISOString(),
    cells: days.map((d) => [d.week, d.day, levelFor(d.count, thresholds), d.count, d.date]),
    monthLabels,
  }
}
