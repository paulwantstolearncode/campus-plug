import type { Metadata } from 'next'

// Booking requires sign-in, so keep this utility route out of search indexes.
// The canonical is cleared so it never points back to the public /services
// board (which would be misleading for a transactional page).
export const metadata: Metadata = {
  title: 'Book a Service — Campus Plug',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
}

export default function BookServiceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
