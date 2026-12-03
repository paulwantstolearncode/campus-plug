import { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import ListingDetailClient from './ListingDetailClient'
import { SITE_URL } from '@/lib/site'
import {
  buildListingJsonLd,
  getListingDescription,
  serializeJsonLd,
  type ListingSeoData,
} from '@/lib/seo'

type Props = {
  params: Promise<{ id: string }>
}

// Canonical UUID shape — reject malformed ids before they reach Postgres.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Shared by generateMetadata and the page so the public listing is fetched
// once per request (React request memoization).
const getPublicListing = cache(async (id: string): Promise<ListingSeoData | null> => {
  if (!UUID_PATTERN.test(id)) return null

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
    },
  )

  const { data, error } = await supabase
    .from('listings')
    .select('id, title, description, price, max_price, campus_location, category, image_url, images, listing_type, sold_at')
    .eq('id', id)
    .eq('approval_status', 'approved')
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    // Invalid UUID / no matching row are not-found conditions. Other errors
    // (network, schema drift) are handled by the callers as a soft fallback.
    if (error.code === '22P02' || error.code === 'PGRST116') return null
    throw error
  }

  return data as ListingSeoData | null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params

  let listing: ListingSeoData | null = null
  try {
    listing = await getPublicListing(id)
  } catch {
    return {
      title: 'Listing — Campus Plug',
      description: 'Browse this listing on Campus Plug, the student marketplace at University of Ghana.',
    }
  }

  if (!listing) notFound()

  const maxPrice = listing.max_price
  const priceLabel = listing.price
    ? maxPrice && maxPrice > listing.price
      ? `GH₵${Number(listing.price).toLocaleString()} – ${Number(maxPrice).toLocaleString()}`
      : 'GH₵' + Number(listing.price).toLocaleString()
    : ''
  const title = priceLabel ? `${listing.title} — ${priceLabel}` : listing.title
  const description = getListingDescription(listing)
  const imageUrl = listing.image_url || listing.images?.[0] || ''

  // Branded 1200x630 share card rendered by the /api/og edge route —
  // correct aspect on every platform, title/price/location baked in.
  const ogParams = new URLSearchParams({ title: listing.title })
  if (listing.price) ogParams.set('price', Number(listing.price).toLocaleString())
  if (listing.campus_location) ogParams.set('location', listing.campus_location)
  if (listing.category) ogParams.set('category', listing.category.replace(/-/g, ' '))
  if (imageUrl) ogParams.set('image', imageUrl)
  const ogImageUrl = `${SITE_URL}/api/og?${ogParams.toString()}`

  return {
    title: `${listing.title} — Campus Plug`,
    description,
    alternates: { canonical: `/listing/${id}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/listing/${id}`,
      siteName: 'Campus Plug',
      locale: 'en_GH',
      // TODO: og:type "product" would be ideal but Next.js Metadata API doesn't support it — using "website"
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: listing.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params

  let listing: ListingSeoData | null = null
  try {
    listing = await getPublicListing(id)
  } catch {
    // Transient database errors fall back to the client-side detail view.
    return <ListingDetailClient />
  }

  if (!listing) notFound()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildListingJsonLd(listing)) }}
      />
      <ListingDetailClient />
    </>
  )
}
