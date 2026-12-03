import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/site'
import { serializeJsonLd } from '@/lib/seo'
import ServicesClient from './ServicesClient'

const title = 'UG Student Services & Products — Campus Plug'
const description =
  'Find hair braiding, tutoring, phone and laptop repairs, food, photography, electronics and hostel essentials from verified University of Ghana students.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/services' },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/services`,
    siteName: 'Campus Plug',
    locale: 'en_GH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

const servicesJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'UG Student Services & Products',
  description,
  url: `${SITE_URL}/services`,
  inLanguage: 'en-GH',
  about: {
    '@type': 'Place',
    name: 'University of Ghana, Legon, Accra',
  },
  mainEntity: {
    '@type': 'ItemList',
    name: 'Services and products from verified UG students',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Hair & Beauty', url: `${SITE_URL}/services?category=hair-beauty` },
      { '@type': 'ListItem', position: 2, name: 'Tutoring & Academic Help', url: `${SITE_URL}/services?category=tutoring` },
      { '@type': 'ListItem', position: 3, name: 'Tech & Repairs', url: `${SITE_URL}/services?category=tech-repairs` },
      { '@type': 'ListItem', position: 4, name: 'Food & Catering', url: `${SITE_URL}/services?category=food-catering` },
      { '@type': 'ListItem', position: 5, name: 'Electronics & Gadgets', url: `${SITE_URL}/services?category=electronics-gadgets` },
      { '@type': 'ListItem', position: 6, name: 'Hostel Essentials', url: `${SITE_URL}/services?category=hostel-essentials` },
    ],
  },
}

export default function ServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(servicesJsonLd) }}
      />
      <ServicesClient />

      {/* Server-rendered crawl path: the interactive board above is client-side,
          so this gives search engines indexable copy and internal links. */}
      <section className="bg-white border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 md:py-20">
          <h2 className="text-2xl md:text-3xl font-bold text-charcoal mb-3">
            Campus services and student products around Legon
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            Campus Plug brings verified University of Ghana students together in one marketplace.
            Whether you need a braider in Pentagon, a tutor for your next exam, a phone repair near
            Akuafo Hall, or a kettle for your hostel room, message the seller directly on WhatsApp
            and agree on pickup or delivery.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Hair braiding & beauty', href: '/services?category=hair-beauty' },
              { label: 'Tutoring & past questions', href: '/services?category=tutoring' },
              { label: 'Phone & laptop repairs', href: '/services?category=tech-repairs' },
              { label: 'Home-cooked food', href: '/services?category=food-catering' },
              { label: 'Electronics & gadgets', href: '/services?category=electronics-gadgets' },
              { label: 'Hostel essentials', href: '/services?category=hostel-essentials' },
              { label: 'Browse all categories', href: '/categories' },
              { label: 'Post a wanted request', href: '/requests' },
            ].map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="inline-flex items-center px-4 py-2 rounded-full bg-charcoal text-white text-sm font-medium hover:bg-black transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
