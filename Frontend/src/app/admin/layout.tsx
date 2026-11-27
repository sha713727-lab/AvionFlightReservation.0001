import type { Metadata } from 'next'
import { Toaster } from 'sonner'

export const metadata: Metadata = { title: 'Admin | AvionFlightReservation', robots: { index: false, follow: false } }

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      {/* Toasts are only used in the admin, so public pages don't ship the library. */}
      <Toaster position="top-center" richColors closeButton />
    </>
  )
}
