import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

const title = 'Privacy Policy — Campus Plug'
const description = 'How Campus Plug collects, uses and protects information for University of Ghana students buying and selling through the marketplace.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/privacy' },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/privacy`,
    siteName: 'Campus Plug',
    locale: 'en_GH',
    type: 'website',
  },
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
