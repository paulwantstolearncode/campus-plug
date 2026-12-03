import { describe, it, expect } from 'vitest'
import {
  buildListingJsonLd,
  getListingDescription,
  serializeJsonLd,
  truncateDescription,
  type ListingSeoData,
} from '@/lib/seo'

const listing: ListingSeoData = {
  id: '11111111-2222-3333-4444-555555555555',
  title: 'Knotless braids',
  description: '  Fresh braids done in your hostel.  ',
  price: 120,
  max_price: null,
  campus_location: 'Pentagon',
  category: 'hair-beauty',
  image_url: 'https://images.example/braids.jpg',
  images: null,
  listing_type: 'service',
  sold_at: null,
}

describe('seo helpers', () => {
  it('normalises and truncates long descriptions at a word boundary', () => {
    const excerpt = truncateDescription('word '.repeat(100), 60)
    expect(excerpt.length).toBeLessThanOrEqual(60)
    expect(excerpt.endsWith('…')).toBe(true)
    expect(excerpt).not.toContain('  ')
  })

  it('builds a readable listing description with location context', () => {
    expect(getListingDescription(listing)).toBe(
      'Fresh braids done in your hostel. Available at Pentagon.',
    )
  })

  it('marks service listings as Service and product listings as Product', () => {
    const service = buildListingJsonLd(listing)
    expect(service['@type']).toBe('Service')
    expect(service.offers).toMatchObject({
      priceCurrency: 'GHS',
      price: 120,
      availability: 'https://schema.org/InStock',
    })

    const product = buildListingJsonLd({ ...listing, listing_type: 'product' })
    expect(product['@type']).toBe('Product')
  })

  it('escapes HTML characters in JSON-LD payloads', () => {
    expect(serializeJsonLd({ value: '</script><b>x</b>' })).toContain('\\u003c')
    expect(serializeJsonLd({ value: '</script><b>x</b>' })).not.toContain('</script>')
  })
})
