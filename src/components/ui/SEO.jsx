import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router'
import { BASE_URL } from '../../utils/seo'

const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`

/** Page metadata. The canonical URL defaults to the current path, without query or trailing slash. */
export default function SEO({ title, description, url, image = DEFAULT_IMAGE, type = 'website' }) {
  const { pathname } = useLocation()
  const canonical = url ?? BASE_URL + (pathname.replace(/\/+$/, '') || '/')

  return (
    <Helmet>
      <title>{title}</title>
      <link rel="canonical" href={canonical} />
      <meta name="description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Learn Blazingly Fast" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  )
}
