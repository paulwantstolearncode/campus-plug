import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

const title = 'Sell to UG Students — Become a Campus Plug Seller'
const description = 'Apply to sell products or offer services on Campus Plug. Reach University of Ghana students, chat with buyers on WhatsApp and grow your campus side hustle.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/become-seller' },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/become-seller`,
    siteName: 'Campus Plug',
    locale: 'en_GH',
    type: 'website',
  },
}

export default function BecomeSellerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
