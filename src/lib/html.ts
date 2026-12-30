/**
 * Pages are built as HTML strings and painted again whenever the language
 * changes. `html` is a tagged template that escapes every interpolated value
 * unless it was itself produced by `html` (or marked with `raw`), so content
 * can never inject markup by accident.
 */
export class SafeHtml {
  constructor(readonly value: string) {}
  toString() {
    return this.value
  }
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function esc(text: unknown): string {
  return String(text).replace(/[&<>"']/g, (c) => ESCAPES[c])
}

type Part = SafeHtml | string | number | false | null | undefined | Part[]

function render(part: Part): string {
  if (part === false || part === null || part === undefined) return ''
  if (part instanceof SafeHtml) return part.value
  if (Array.isArray(part)) return part.map(render).join('')
  return esc(part)
}

export function html(strings: TemplateStringsArray, ...parts: Part[]): SafeHtml {
  let out = strings[0]
  for (let i = 0; i < parts.length; i++) out += render(parts[i]) + strings[i + 1]
  return new SafeHtml(out)
}

/** Markup written by us (icons), never text from content files. */
export function raw(markup: string): SafeHtml {
  return new SafeHtml(markup)
}
