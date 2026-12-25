const accessibility = {
  id: 'accessibility',
  title: 'Web Accessibility',
  color: 'green',
  category: 'Frontend',
  description: 'Semantic HTML, keyboard and focus, ARIA, forms, contrast, motion, and how to test with real tools',
  sections: [
    {
      title: 'Principles',
      items: [
        { label: 'WCAG in one screen', language: 'text', code: `Perceivable     text alternatives, captions, enough contrast
Operable        everything works with a keyboard, no time traps
Understandable  clear labels, predictable behavior, helpful errors
Robust          valid semantics that assistive tech can read

Target: WCAG 2.2 level AA (the usual legal and industry bar)` },
        { label: 'Who you are building for', language: 'text', code: `Screen reader users (blind, low vision)
Keyboard-only users (motor impairments, power users)
Screen magnifier and zoom users
Deaf and hard-of-hearing users (captions)
People with cognitive, vestibular, or color-vision differences`, note: 'Accessible sites also work better on mobile, in sunlight, and for search engines' },
      ]
    },
    {
      title: 'Semantic HTML First',
      items: [
        { label: 'Use the real element', language: 'html', code: `<!-- Bad: not focusable, no role, no Enter/Space handling -->
<div class="btn" onclick="save()">Save</div>

<!-- Good: all of that for free -->
<button type="button" onclick="save()">Save</button>

<a href="/pricing">Pricing</a>   <!-- navigates -->
<button>Open menu</button>        <!-- does something on the page -->` },
        { label: 'Page structure', language: 'html', code: `<header>…</header>
<nav aria-label="Main">…</nav>
<main>
  <h1>One per page</h1>
  <h2>Sections in order</h2>      <!-- don't skip levels for styling -->
</main>
<footer>…</footer>`, note: 'Screen reader users jump between landmarks and headings to skim, the way sighted users scan' },
        { label: 'Images', language: 'html', code: `<img src="chart.png" alt="Signups doubled from March to June">
<img src="divider.svg" alt="">          <!-- decorative: empty alt -->
<button aria-label="Close"><svg aria-hidden="true">…</svg></button>`, note: 'Describe the purpose, not the pixels. Never omit alt entirely: readers then announce the file name' },
      ]
    },
    {
      title: 'Keyboard & Focus',
      items: [
        { label: 'Rules', language: 'text', code: `Tab / Shift+Tab reaches every interactive element, in visual order
Enter activates links and buttons; Space activates buttons
Escape closes dialogs and menus
Focus is always visible
No keyboard traps (except inside an open modal)` },
        { label: 'tabindex', language: 'html', code: `tabindex="0"    add a custom widget to the normal tab order
tabindex="-1"   focusable by script only (headings after route change)
tabindex="5"    never: positive values break the natural order` },
        { label: 'Visible focus & skip link', language: 'css', code: `:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}

.skip-link { position: absolute; left: -9999px; }
.skip-link:focus { left: 1rem; top: 1rem; }`, note: 'Pair with <a class="skip-link" href="#main">Skip to content</a> as the first element in <body>' },
        { label: 'Modals', language: 'html', code: `<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete project?</h2>
  <button>Cancel</button> <button>Delete</button>
</dialog>
<script>document.getElementById('confirm').showModal()</script>`, note: 'Native <dialog> with showModal() traps focus, closes on Escape, and makes the page behind it inert. Return focus to the trigger on close' },
      ]
    },
    {
      title: 'ARIA',
      items: [
        { label: 'First rule of ARIA', language: 'text', code: `If a native element does the job, use it instead of ARIA.
ARIA changes what assistive tech announces; it adds no behavior.
role="button" on a div still needs tabindex, Enter, and Space handling.` },
        { label: 'Naming', language: 'html', code: `<button aria-label="Search">🔍</button>
<section aria-labelledby="billing-h"><h2 id="billing-h">Billing</h2>…</section>
<input aria-describedby="pw-hint"> <p id="pw-hint">At least 12 characters</p>`, note: 'labelledby points to visible text (preferred); aria-label is for when there is none' },
        { label: 'State & live regions', language: 'html', code: `<button aria-expanded="false" aria-controls="faq-1">Shipping</button>
<div id="faq-1" hidden>…</div>

<div aria-live="polite">3 results found</div>   <!-- announced when it changes -->
<div role="alert">Payment failed</div>          <!-- announced immediately -->`, note: 'The live region must exist in the DOM before its text changes, or nothing is announced' },
        { label: 'aria-hidden pitfalls', language: 'text', code: `aria-hidden="true" hides from screen readers but NOT from the keyboard
Never put focusable elements inside aria-hidden content
Use the inert attribute to hide AND disable a whole region` },
      ]
    },
    {
      title: 'Forms',
      items: [
        { label: 'Labels and errors', language: 'html', code: `<label for="email">Email</label>
<input id="email" type="email" autocomplete="email" required
       aria-invalid="true" aria-describedby="email-err">
<p id="email-err">Enter an address like name@example.com</p>`, note: 'Placeholders are not labels: they disappear on typing and often fail contrast' },
        { label: 'Groups', language: 'html', code: `<fieldset>
  <legend>Plan</legend>
  <label><input type="radio" name="plan" value="free"> Free</label>
  <label><input type="radio" name="plan" value="pro"> Pro</label>
</fieldset>` },
        { label: 'Error handling', language: 'text', code: `Say what went wrong and how to fix it, in text (not only red borders)
On submit with errors, move focus to an error summary or the first bad field
Don't clear what the user typed
Give enough time; warn before a session times out` },
      ]
    },
    {
      title: 'Color, Zoom & Motion',
      items: [
        { label: 'Contrast ratios (AA)', language: 'text', code: `Normal text               4.5 : 1
Large text (24px, or 18.66px bold)  3 : 1
Icons, borders, focus rings         3 : 1 against neighbors
Touch / click targets               at least 24 × 24 CSS px (WCAG 2.2)`, note: 'Never use color alone to convey meaning: add an icon, text, or pattern' },
        { label: 'Zoom & reflow', language: 'text', code: `Works at 200% zoom with no lost content
Reflows to a single column at 320 CSS px wide (no horizontal scroll)
Use rem/em for font sizes so user settings apply
Never disable pinch zoom (user-scalable=no)` },
        { label: 'Reduced motion', language: 'css', code: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}`, note: 'Large parallax and zoom animations can trigger dizziness and nausea' },
      ]
    },
    {
      title: 'React & Testing',
      items: [
        { label: 'React specifics', language: 'jsx', code: `function NameField() {
  const id = useId()                     // stable unique id per component
  return (
    <>
      <label htmlFor={id}>Name</label>   {/* htmlFor, not for */}
      <input id={id} />
    </>
  )
}

// After client-side navigation, move focus to the new page heading
useEffect(() => { headingRef.current?.focus() }, [pathname])` },
        { label: 'Test it', language: 'text', code: `1. Unplug the mouse: complete every task with the keyboard
2. Screen reader: VoiceOver (Cmd+F5 on macOS), NVDA (Windows), TalkBack (Android)
3. Automated: axe DevTools, Lighthouse, eslint-plugin-jsx-a11y
4. Zoom to 200% and test at 320px width
5. Check contrast with a contrast checker`, note: 'Automated tools catch roughly a third of issues; keyboard and screen reader passes find the rest' },
        { label: 'Accessible tests', language: 'javascript', code: `// Playwright / Testing Library: query the way users perceive the page
await page.getByRole('button', { name: 'Save' }).click()
await expect(page.getByRole('dialog', { name: 'Delete project?' })).toBeVisible()

// @axe-core/playwright
const results = await new AxeBuilder({ page }).analyze()
expect(results.violations).toEqual([])`, note: 'If getByRole cannot find it, a screen reader user probably cannot either' },
      ]
    },
    {
      title: 'Component Patterns',
      items: [
        { label: 'Tabs', language: 'html', code: `<div role="tablist" aria-label="Plans">\n  <button role="tab" id="t1" aria-controls="p1" aria-selected="true">Free</button>\n  <button role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">Pro</button>\n</div>\n<div role="tabpanel" id="p1" aria-labelledby="t1">…</div>\n<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>\n<!-- Left and right arrows move between tabs, Tab moves into the panel -->` },
        { label: 'Menu button and disclosure', language: 'html', code: `<button aria-expanded="false" aria-controls="filters">Filters</button>\n<div id="filters" hidden>…</div>\n\n<nav aria-label="Main">\n  <ul><li><a href="/" aria-current="page">Home</a></li></ul>\n</nav>\n<!-- role="menu" is for app-style menus, not for site navigation -->` },
        { label: 'Icons, tables and loading', language: 'html', code: `<button aria-label="Close"><svg aria-hidden="true">…</svg></button>\n\n<table>\n  <caption>Sales by month</caption>\n  <tr><th scope="col">Month</th><th scope="col">Total</th></tr>\n  <tr><th scope="row">January</th><td>120</td></tr>\n</table>\n\n<div role="status">Saved</div>        <!-- announced politely -->\n<div role="alert">Payment failed</div>  <!-- announced at once -->` },
        { label: 'Visually hidden text', language: 'css', code: `.sr-only {\n  position: absolute; width: 1px; height: 1px;\n  margin: -1px; padding: 0; border: 0;\n  overflow: hidden; clip-path: inset(50%); white-space: nowrap;\n}` },
      ]
    },
    {
      title: 'Screen Readers & Testing',
      items: [
        { label: 'VoiceOver and NVDA', language: 'text', code: `VoiceOver (Mac)      NVDA (Windows)\nOn / off            Cmd + F5             Ctrl + Alt + N / Insert + Q\nNext item           VO + Right           Down arrow\nNext heading        VO + Cmd + H         H\nList of elements    VO + U               Insert + F7\nActivate            VO + Space           Enter\nStop talking        Ctrl                 Ctrl\n\nVO = Ctrl + Option` },
        { label: 'Automated checks', language: 'bash', code: `npx @axe-core/cli http://localhost:3000\nnpx lighthouse http://localhost:3000 --only-categories=accessibility\nnpm i -D eslint-plugin-jsx-a11y`, note: 'Tools catch only some problems. Always try the page with a keyboard and a screen reader.' },
      ]
    },
    {
      title: 'Common Failures',
      items: [
        { label: 'Fix these first', language: 'text', code: `Low contrast text               4.5:1 for normal text, 3:1 for large\nImages without alt              alt="" when purely decorative\nInputs without labels           a placeholder is not a label\nEmpty links and buttons         give icon buttons a name\nMissing page language           <html lang="en">\nClickable <div>                 use <button>\nSmall targets                   at least 24 x 24 px (WCAG 2.2 AA)\nRemoved focus outline           style :focus-visible instead\nColour as the only signal       add text or an icon` },
        { label: 'Writing good alt text', language: 'text', code: `Say what matters in this context, usually in under 125 characters\nSkip "image of": the screen reader already says it\nImage is a link: describe where it goes\nChart: the conclusion in alt, the data in a table nearby\nDecorative: alt="" (not a missing alt)` },
      ]
    },
  ]
}

export default accessibility
