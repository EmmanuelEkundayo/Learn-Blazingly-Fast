const tailwind = {
  id: 'tailwind', title: 'Tailwind CSS', color: 'cyan',
  category: 'Frontend',
  description: 'Layout, spacing, type, states, dark mode, responsive design and recipes',
  sections: [
    {
      title: 'Layout',
      items: [
        { label: 'Flexbox', language: 'html', code: `<div class="flex items-center justify-between gap-4">\n  <div class="flex-1 min-w-0 truncate">Fills the space, cuts long text</div>\n  <button class="shrink-0">Never squashed</button>\n</div>\n<div class="flex flex-col md:flex-row flex-wrap">…</div>` },
        { label: 'Grid', language: 'html', code: `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">…</div>\n<div class="grid grid-cols-[200px_1fr]">sidebar and content</div>\n<div class="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">fits by itself</div>\n<div class="col-span-2 row-span-2">bigger item</div>` },
        { label: 'Position', language: 'html', code: `<div class="relative">\n  <span class="absolute top-2 right-2">badge</span>\n</div>\n<header class="sticky top-0 z-10">…</header>\n<div class="fixed inset-0 bg-black/50">overlay</div>\n<div class="grid place-items-center min-h-dvh">perfectly centred</div>` },
      ]
    },
    {
      title: 'Size & Space',
      items: [
        { label: 'The scale', language: 'text', code: `1 = 0.25rem = 4px     4 = 16px     8 = 32px     16 = 64px\n\np-4   all sides       px-4  left and right     pt-4  top\nm-4   margin          mx-auto  centre a block  -mt-2 negative\ngap-4 between items   space-y-4  between stacked children` },
        { label: 'Width and height', language: 'html', code: `<div class="w-full max-w-prose mx-auto">readable text width</div>\n<div class="w-1/2 h-64">half</div>\n<div class="size-10">same width and height</div>\n<img class="aspect-video object-cover w-full" src="a.jpg" alt="">\n<div class="w-[37rem] top-[117px]">any value in square brackets</div>` },
      ]
    },
    {
      title: 'Text & Colour',
      items: [
        { label: 'Type', language: 'html', code: `<h1 class="text-4xl font-bold tracking-tight text-balance">Title</h1>\n<p class="text-base leading-relaxed text-gray-600">Body</p>\n<p class="truncate">One line…</p>\n<p class="line-clamp-3">Three lines…</p>\n<a class="underline underline-offset-4 decoration-2">Link</a>\n<td class="tabular-nums text-right">1,234</td>` },
        { label: 'Colour, borders, shadow', language: 'html', code: `<div class="bg-blue-600 text-white">50 is lightest, 950 darkest</div>\n<div class="bg-blue-600/20">20% opacity</div>\n<div class="border border-gray-200 rounded-xl shadow-md">card</div>\n<div class="ring-2 ring-blue-500 ring-offset-2">outline</div>\n<ul class="divide-y divide-gray-200">lines between items</ul>` },
      ]
    },
    {
      title: 'States & Screens',
      items: [
        { label: 'Hover, focus, disabled', language: 'html', code: `<button class="bg-blue-600 hover:bg-blue-700 active:scale-95\n               focus-visible:outline-2 focus-visible:outline-blue-500\n               disabled:opacity-50 disabled:cursor-not-allowed\n               transition duration-150">Save</button>` },
        { label: 'Style by parent, sibling or attribute', language: 'html', code: `<a class="group"><span class="group-hover:underline">Read more</span></a>\n\n<input class="peer" type="email" required>\n<p class="hidden peer-invalid:block text-red-600">Check your email</p>\n\n<div class="aria-expanded:bg-gray-100 data-[state=open]:rotate-180">…</div>\n<li class="first:pt-0 last:pb-0 odd:bg-gray-50">…</li>\n<form class="has-[:invalid]:border-red-500">…</form>` },
        { label: 'Breakpoints', language: 'text', code: `(none)  every size: write the phone version first\nsm:     640px and wider       lg:   1024px and wider\nmd:     768px and wider       xl:   1280px and wider\n\nmax-md:hidden     below md only\n@container on a parent, @md: on the child: react to the parent's width (v4)` },
        { label: 'Dark mode and motion', language: 'html', code: `<div class="bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">…</div>\n<div class="animate-spin motion-reduce:animate-none">⏳</div>\n<div class="animate-pulse bg-gray-200 h-4 rounded">loading</div>` },
      ]
    },
    {
      title: 'Set Up & Customise',
      items: [
        { label: 'Version 4', language: 'css', code: `/* npm install tailwindcss @tailwindcss/vite, then add the plugin in vite.config */\n@import "tailwindcss";\n\n@theme {\n  --color-brand: #6d28d9;          /* bg-brand, text-brand */\n  --font-display: "Fraunces", serif;\n  --breakpoint-3xl: 120rem;\n}\n\n/* Switch dark mode with a class instead of the system setting */\n@custom-variant dark (&:where(.dark, .dark *));\n\n@utility scroll-hidden {\n  scrollbar-width: none;\n}` },
        { label: 'Version 3', language: 'javascript', code: `// tailwind.config.js\nexport default {\n  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],\n  darkMode: 'class',\n  theme: {\n    extend: { colors: { brand: '#6d28d9' } },   // extend keeps the defaults\n  },\n}` },
        { label: 'Classes must be complete words', language: 'jsx', code: `// Wrong: Tailwind never sees "bg-red-500" in the source\nconst Bad = ({ color }) => <p className={\`bg-\${color}-500\`} />\n\n// Right: write whole class names\nconst colors = { red: 'bg-red-500', green: 'bg-green-500' }\nconst Good = ({ color }) => <p className={colors[color]} />` },
        { label: 'Merge classes safely', language: 'javascript', code: `import { clsx } from 'clsx'\nimport { twMerge } from 'tailwind-merge'\n\nexport const cn = (...inputs) => twMerge(clsx(inputs))\n\ncn('p-2 text-sm', isBig && 'p-6')   // the later padding wins` },
      ]
    },
    {
      title: 'Recipes',
      items: [
        { label: 'Card', language: 'html', code: `<article class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">\n  <h3 class="font-semibold">Title</h3>\n  <p class="mt-2 text-sm text-gray-600">Some words.</p>\n</article>` },
        { label: 'Text input', language: 'html', code: `<label class="block">\n  <span class="text-sm font-medium">Email</span>\n  <input type="email" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2\n    focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30">\n</label>` },
        { label: 'Useful odds and ends', language: 'text', code: `sr-only            hidden, but read aloud by screen readers\nnot-sr-only        undo it (skip links, on focus)\npointer-events-none   clicks pass through\nselect-none        text can't be selected\noverflow-x-auto    wide tables scroll\nscroll-mt-20       leave room for a sticky header when jumping to a heading\n!p-0 (v3), p-0! (v4)   force it with !important` },
      ]
    },
  ]
}

export default tailwind
