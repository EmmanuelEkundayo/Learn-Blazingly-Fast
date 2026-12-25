import { BASE_URL } from './seo'

export function buildNotesMarkdown(items) {
  if (items.length === 0) return ''
  const sections = items.map(
    ({ slug, title, text }) => `## [${title}](${BASE_URL}/concept/${slug})\n\n${text.trim()}`,
  )
  return `# My Notes\n\n${sections.join('\n\n')}\n`
}