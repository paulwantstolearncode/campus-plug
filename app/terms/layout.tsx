import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

const title = 'Terms of Service — Campus Plug'
const description = 'The rules for using Campus Plug, the University of Ghana student marketplace for buying, selling and offering campus services.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/terms' },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/terms`,
    siteName: 'Campus Plug',
    locale: 'en_GH',
    type: 'website',
  },
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
