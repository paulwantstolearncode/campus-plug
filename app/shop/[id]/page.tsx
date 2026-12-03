import { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { getSellerWithListings } from '@/lib/sellers'
import { SITE_URL } from '@/lib/site'
import { formatName } from '@/lib/formatName'
import { serializeJsonLd } from '@/lib/seo'
import ShopClient from './ShopClient'

type Props = {
  params: Promise<{ id: string }>
}

// Memoize the seller lookup so generateMetadata and the page share one
// request instead of querying Supabase twice.
const getSeller = cache(getSellerWithListings)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params

  const seller = await getSeller(id)
  if (!seller) notFound()

  const displayName = formatName(seller.full_name)
  const listingCount = seller.listings.length

  const title = `${displayName}'s Shop on Campus Plug`
  const description = listingCount > 0
    ? `${listingCount} item${listingCount !== 1 ? 's' : ''} available • ${seller.campus_location || 'University of Ghana'}`
    : `${displayName}'s shop on Campus Plug — the student marketplace at University of Ghana.`
  const imageUrl = seller.listings[0]?.image_url || ''

  return {
    title: `${displayName}'s Shop — Campus Plug`,
    description,
    alternates: { canonical: `/shop/${id}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/shop/${id}`,
      siteName: 'Campus Plug',
      locale: 'en_GH',
      type: 'website',
      images: imageUrl ? [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${displayName}'s Shop on Campus Plug`,
        },
      ] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  }
}

export default async function ShopPage({ params }: Props) {
  const { id } = await params
  const seller = await getSeller(id)

  if (!seller) notFound()

  const displayName = formatName(seller.full_name)
  const shopUrl = `${SITE_URL}/shop/${id}`
  const shopJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `${displayName}'s Shop on Campus Plug`,
    url: shopUrl,
    description: `${displayName}'s student shop at ${seller.campus_location || 'University of Ghana'} on Campus Plug.`,
    mainEntity: {
      '@type': 'Person',
      name: displayName,
      url: shopUrl,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(shopJsonLd) }}
      />
      <ShopClient seller={seller} />
    </>
  )
}
