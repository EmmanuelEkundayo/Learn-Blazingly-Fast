// @vitest-environment node
import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { renderPage } from './prerender_meta.js'

const template = fs.readFileSync('index.html', 'utf8')
const page = { title: 'A & B "quoted" — $& site', description: 'x < y', url: 'https://e.com/concept/a', image: 'https://e.com/og/dsa.png', type: 'article' }

describe('renderPage', () => {
  const html = renderPage(template, page)

  it('replaces every default tag, escaped', () => {
    expect(html).toContain('<title>A &amp; B &quot;quoted&quot; — $&amp; site</title>')
    expect(html).toContain('property="og:title" content="A &amp; B &quot;quoted&quot; — $&amp; site"')
    expect(html).toContain('name="description" content="x &lt; y"')
    expect(html.match(/https:\/\/e\.com\/og\/dsa\.png/g)).toHaveLength(2)
    expect(html).not.toContain('og-image.png')
  })

  it('adds one canonical URL and keeps the app script', () => {
    expect(html.match(/rel="canonical"/g)).toHaveLength(1)
    expect(html).toContain('property="og:url" content="https://e.com/concept/a"')
    expect(html).toContain('src="/src/main.jsx"')
  })
})
