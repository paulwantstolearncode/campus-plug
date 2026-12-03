import { SITE_URL } from '@/lib/site'

export interface ListingSeoData {
  id: string
  title: string
  description: string | null
  price: number
  max_price: number | null
  campus_location: string | null
  category: string | null
  image_url: string | null
  images: string[] | null
  listing_type: string
  sold_at: string | null
}

/** Keep snippets readable when seller descriptions are long or multiline. */
export function truncateDescription(value: string, maxLength = 160): string {
  const normalized = value.replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLength) return normalized

  const excerpt = normalized.slice(0, maxLength - 1)
  const lastSpace = excerpt.lastIndexOf(' ')
  const end = lastSpace >= Math.floor(maxLength * 0.6) ? lastSpace : excerpt.length
  return `${excerpt.slice(0, end).trimEnd()}…`
}

export function getListingDescription(listing: ListingSeoData): string {
  const location = listing.campus_location || 'University of Ghana'
  const detail = listing.description?.replace(/\s+/g, ' ').trim()
  const summary = detail ||
    `${listing.title} ${listing.listing_type === 'service' ? 'service' : 'for sale'} from a verified UG student on Campus Plug.`
  const sentence = /[.!?]$/.test(summary) ? summary : `${summary}.`
  return truncateDescription(`${sentence} Available at ${location}.`)
}

export function getListingImage(listing: ListingSeoData): string | undefined {
  return listing.image_url || listing.images?.[0] || undefined
}

/** Product and Service markup for public, approved listing pages. */
export function buildListingJsonLd(listing: ListingSeoData): Record<string, unknown> {
  const url = `${SITE_URL}/listing/${listing.id}`
  const image = getListingImage(listing)
  const shared = {
    name: listing.title,
    description: getListingDescription(listing),
    image,
    category: listing.category?.replace(/-/g, ' ') || undefined,
    url,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'GHS',
      price: listing.price,
      url,
      availability: listing.sold_at
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock',
    },
  }

  if (listing.listing_type === 'service') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Service',
      ...shared,
      areaServed: {
        '@type': 'Place',
        name: listing.campus_location || 'University of Ghana, Legon, Accra',
      },
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    ...shared,
  }
}

/** JSON-LD is data, not executable code; native script tags are appropriate. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
