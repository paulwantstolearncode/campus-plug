import type { Metadata } from 'next'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import LandingPage from './LandingPage'
import HomeFeed from '@/app/components/HomeFeed'
import { SITE_URL } from '@/lib/site'
import { serializeJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Campus Plug',
      alternateName: 'Campus Plug Ghana',
      description:
        'The University of Ghana student marketplace for verified services and products, from hair braiding and tutoring to hostel essentials and phone repairs.',
      inLanguage: 'en-GH',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/services?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Campus Plug',
      alternateName: 'Campus Plug Ghana',
      url: SITE_URL,
      description:
        'A student marketplace built for the University of Ghana community, connecting verified student sellers with buyers on campus.',
      areaServed: {
        '@type': 'Place',
        name: 'University of Ghana, Legon, Accra',
      },
    },
  ],
}

export default async function Home() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() {},
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Logged-out visitors land on the SEO-optimised, server-rendered
  // LandingPage. Logged-in users get the interactive client feed.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      {user ? <HomeFeed user={user} /> : <LandingPage />}
    </>
  )
}
