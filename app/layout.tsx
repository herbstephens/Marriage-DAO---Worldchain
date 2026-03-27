import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'HumanBond — Two-Person DAO Protocol',
  description: 'Form a verified on-chain partnership between two humans. Shared treasury, daily TIME yield, governance.',
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: 'HumanBond Protocol',
    description: 'On-chain two-person DAO formation via World ID verification.',
    siteName: 'HumanBond',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="app-shell">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  )
}
