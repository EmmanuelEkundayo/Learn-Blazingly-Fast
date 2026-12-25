const nextjs = {
  id: 'nextjs', title: 'Next.js', color: 'indigo',
  category: 'Frontend',
  description: 'App Router: routing, server components, data, actions, caching and deployment',
  sections: [
    {
      title: 'Routing',
      items: [
        { label: 'File conventions', language: 'text', code: `app/\n  layout.tsx            shared frame around pages (must have html and body)\n  page.tsx              /\n  loading.tsx           shown while the page loads\n  error.tsx             shown when something throws ('use client')\n  not-found.tsx         404\n  blog/[slug]/page.tsx  /blog/hello\n  docs/[...path]/       /docs/a/b/c\n  (shop)/cart/page.tsx  /cart: brackets group files, not URLs\n  api/users/route.ts    an API endpoint` },
        { label: 'Dynamic page', language: 'tsx', code: `type Props = {\n  params: Promise<{ slug: string }>\n  searchParams: Promise<{ page?: string }>\n}\n\nexport default async function Page({ params, searchParams }: Props) {\n  const { slug } = await params          // a Promise since Next.js 15\n  const { page = '1' } = await searchParams\n  const post = await getPost(slug)\n  if (!post) notFound()                  // from next/navigation\n  return <h1>{post.title} (page {page})</h1>\n}` },
        { label: 'Links and navigation', language: 'tsx', code: `import Link from 'next/link'\n\nexport const Nav = () => <Link href="/blog">Blog</Link>\n\n// In a client component\n'use client'\nimport { useRouter, usePathname, useSearchParams } from 'next/navigation'\n\nconst router = useRouter()\nrouter.push('/dashboard')\nrouter.replace('/login')\nrouter.refresh()                         // fetch server data again` },
      ]
    },
    {
      title: 'Server & Client Components',
      items: [
        { label: 'Which one?', language: 'text', code: `Server (default)    read the database, keep secrets, ship no JavaScript\nClient              useState, useEffect, onClick, browser APIs\n\n'use client' at the top of a file makes it, and everything it imports, client code\nKeep client components small and near the edges of the page` },
        { label: 'Mix them', language: 'tsx', code: `// app/page.tsx: server\nimport { Counter } from './counter'\nimport { db } from '@/lib/db'\n\nexport default async function Page() {\n  const total = await db.likes.count()\n  return <Counter start={total} />       // props must be serializable\n}\n\n// app/counter.tsx: client\n'use client'\nimport { useState } from 'react'\n\nexport function Counter({ start }: { start: number }) {\n  const [n, setN] = useState(start)\n  return <button onClick={() => setN(n + 1)}>{n}</button>\n}` },
        { label: 'Stream slow parts', language: 'tsx', code: `import { Suspense } from 'react'\n\nexport default function Page() {\n  return (\n    <>\n      <Header />\n      <Suspense fallback={<p>Loading reviews…</p>}>\n        <Reviews />\n      </Suspense>\n    </>\n  )\n}` },
      ]
    },
    {
      title: 'Data & Caching',
      items: [
        { label: 'Fetch and cache', language: 'tsx', code: `await fetch(url)                                    // not cached (Next.js 15+)\nawait fetch(url, { cache: 'force-cache' })          // keep it\nawait fetch(url, { next: { revalidate: 60 } })      // refresh at most once a minute\nawait fetch(url, { next: { tags: ['posts'] } })     // clear it by name\n\n// Start requests together\nconst [user, posts] = await Promise.all([getUser(id), getPosts(id)])` },
        { label: 'Build pages ahead of time', language: 'tsx', code: `export async function generateStaticParams() {\n  const posts = await getPosts()\n  return posts.map((p) => ({ slug: p.slug }))\n}\nexport const revalidate = 3600     // rebuild at most once an hour` },
        { label: 'Server actions', language: 'tsx', code: `// app/actions.ts\n'use server'\nimport { revalidatePath } from 'next/cache'\nimport { redirect } from 'next/navigation'\n\nexport async function addPost(formData: FormData) {\n  const user = await getCurrentUser()\n  if (!user) throw new Error('Sign in first')       // anyone can call an action\n  const title = String(formData.get('title') ?? '').trim()\n  if (!title) return\n  await db.posts.create({ title, userId: user.id })\n  revalidatePath('/blog')\n  redirect('/blog')\n}\n\n// In a page\n<form action={addPost}><input name="title" /><button>Add</button></form>` },
        { label: 'Form with pending and error states', language: 'tsx', code: `'use client'\nimport { useActionState } from 'react'\n\nexport function SignUp() {\n  const [state, action, pending] = useActionState(signUp, { error: '' })\n  return (\n    <form action={action}>\n      <input name="email" type="email" />\n      <button disabled={pending}>{pending ? 'Saving…' : 'Sign up'}</button>\n      {state.error && <p role="alert">{state.error}</p>}\n    </form>\n  )\n}` },
      ]
    },
    {
      title: 'Endpoints & Metadata',
      items: [
        { label: 'Route handler', language: 'typescript', code: `// app/api/users/[id]/route.ts\nimport { NextResponse, type NextRequest } from 'next/server'\n\nexport async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params\n  const full = req.nextUrl.searchParams.get('full')\n  const user = await findUser(id, full === '1')\n  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })\n  return NextResponse.json(user)\n}` },
        { label: 'Metadata', language: 'tsx', code: `import type { Metadata } from 'next'\n\nexport const metadata: Metadata = {\n  title: { default: 'My shop', template: '%s | My shop' },\n  description: 'Good things',\n}\nexport async function generateMetadata({ params }: Props): Promise<Metadata> {\n  const post = await getPost((await params).slug)\n  return { title: post.title, openGraph: { images: [post.cover] } }\n}` },
        { label: 'Cookies and headers', language: 'typescript', code: `import { cookies, headers } from 'next/headers'\n\nconst theme = (await cookies()).get('theme')?.value\nconst agent = (await headers()).get('user-agent')\n\n// Only in a server action or route handler\n;(await cookies()).set('theme', 'dark', { httpOnly: true, secure: true, sameSite: 'lax' })` },
      ]
    },
    {
      title: 'Assets & Shipping',
      items: [
        { label: 'Images and fonts', language: 'tsx', code: `import Image from 'next/image'\nimport { Inter } from 'next/font/google'\n\nconst inter = Inter({ subsets: ['latin'] })\n\nexport const Hero = () => (\n  <div className={inter.className}>\n    <Image src="/hero.jpg" alt="Our shop" width={1200} height={600} priority />\n  </div>\n)` },
        { label: 'Environment variables', language: 'bash', code: `# .env.local (never commit it)\nDATABASE_URL=postgres://localhost/shop     # server only\nNEXT_PUBLIC_SITE_URL=https://example.com   # visible to everyone, fixed at build time` },
        { label: 'Commands', language: 'bash', code: `npx create-next-app@latest my-app\nnpm run dev\nnpm run build        # shows which pages are static and which run per request\nnpm start` },
        { label: 'Common errors', language: 'text', code: `"useState only works in a Client Component"   add 'use client'\nHydration mismatch     server and browser drew different things: Date, Math.random, window\nPage never updates     it is cached: revalidatePath or revalidateTag\nredirect() in try/catch does nothing   it works by throwing: call it outside the try` },
      ]
    },
  ]
}

export default nextjs
