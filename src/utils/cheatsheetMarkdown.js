/** A cheat sheet (or some of its sections) as a Markdown document. */
export function cheatsheetToMarkdown(sheet, sections = sheet.sections) {
  const item = ({ label, language, code, note }) => {
    // A fence must be longer than any run of backticks inside it
    const longest = Math.max(0, ...(code.match(/`{3,}/g) ?? []).map(run => run.length))
    const fence = '`'.repeat(Math.max(3, longest + 1))
    return [`### ${label}`, `${fence}${language && language !== 'text' ? language : ''}\n${code}\n${fence}`, note && `> ${note}`].filter(Boolean).join('\n\n')
  }
  return [
    `# ${sheet.title}`,
    sheet.description,
    ...sections.map(s => [`## ${s.title}`, ...s.items.map(item)].join('\n\n')),
    `---\n\nhttps://learnblazinglyfast.tech/cheatsheets/${sheet.id}`,
  ].join('\n\n') + '\n'
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export function downloadMarkdown(sheet, sections) {
  downloadBlob(new Blob([cheatsheetToMarkdown(sheet, sections)], { type: 'text/markdown' }), `${sheet.id}-cheatsheet.md`)
}

/** Every sheet as Markdown files in one zip. */
export async function downloadAllMarkdown(sheets) {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  for (const sheet of sheets) zip.file(`${sheet.id}.md`, cheatsheetToMarkdown(sheet))
  downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }), 'learn-blazingly-fast-cheatsheets.zip')
}
