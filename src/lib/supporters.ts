/**
 * Supporters: the public list on the Support page, and the short note a
 * supporter sends after paying. The service behind it is api/public/_worker.js.
 */
export interface Supporter {
  id: string
  /** YYYY-MM-DD */
  date: string
  /** null means anonymous. */
  name: string | null
  /** true once the owner has found the payment. */
  verified: boolean
}

export type Refusal = 'name' | 'busy' | 'failed'

/** Returns the well-formed records of an answer. A bad entry is skipped, never fatal. */
export function parseSupporters(json: unknown): Supporter[] {
  const list = (json as { notes?: unknown } | null)?.notes
  if (!Array.isArray(list)) return []
  return list.map(parseSupporter).filter((s) => s !== null)
}

export function parseSupporter(item: unknown): Supporter | null {
  if (typeof item !== 'object' || item === null) return null
  const r = item as Record<string, unknown>
  if (typeof r.id !== 'string' || typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null
  return { id: r.id, date: r.date, name: typeof r.name === 'string' && r.name ? r.name : null, verified: r.verified === true }
}

/** A name for one note, made by the page, so that sending the same note twice stores it once. */
export function newId(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function loadSupporters(url: string): Promise<Supporter[]> {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  return res.ok ? parseSupporters(await res.json()) : []
}

/** Stores a note and returns it as it now stands in the list, or says why it was refused. */
export async function sendNote(url: string, note: { id: string; name: string; amount: string; currency: 'CNY' | 'AUD'; botcheck: boolean }): Promise<Supporter | Refusal> {
  try {
    // Sent as plain text on purpose: JSON would make the browser ask for permission first, one more trip that can fail.
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(note), signal: AbortSignal.timeout(20_000) })
    const answer = (await res.json()) as { note?: unknown; error?: unknown }
    if (res.ok) return parseSupporter(answer.note) ?? 'failed'
    return answer.error === 'name' || answer.error === 'busy' ? answer.error : 'failed'
  } catch {
    return 'failed'
  }
}
