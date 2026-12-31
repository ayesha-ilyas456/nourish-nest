import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import StoreHydration from '@/components/StoreHydration'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nourish Nest by Bano | Homemade Breakfast Blends, Nuts, Seeds & Dried Fruits',
  description: 'Homemade muesli, granola and overnight oats mixes, plus nuts, seeds and dried fruits. Order online with Cash on Delivery or WhatsApp.',
  keywords: 'homemade muesli, granola, overnight oats, nuts, seeds, dried fruits, healthy breakfast, Nourish Nest by Bano',
  authors: [{ name: 'Nourish Nest by Bano' }],
  openGraph: {
    title: 'Nourish Nest by Bano',
    description: 'Homemade breakfast blends, nuts, seeds and dried fruits.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <StoreHydration />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 2500,
            style: { background: '#5a2c12', color: '#fffaf3', fontFamily: 'DM Sans, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#e7b06e', secondary: '#5a2c12' } },
          }}
        />
      </body>
    </html>
  )
}
