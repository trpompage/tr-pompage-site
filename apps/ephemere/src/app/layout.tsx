import type { Metadata, Viewport } from 'next'
import { Figtree } from 'next/font/google'
import './globals.css'
import { StoreProvider } from '@/lib/store'
import { PhoneShell } from '@/components/shell/PhoneShell'
import { Gate } from '@/components/shell/Gate'

// Une seule famille pour toute l'app. Le contraste vient du gras (400 -> 800),
// pas d'un empilement de polices : moins a charger, moins a reconnaitre.
const sans = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--ff-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ÉPHÉMÈRE — prototype',
  description: 'Un drop par jour, effacé au bout de 24 h. Prototype, données fictives.',
  applicationName: 'ÉPHÉMÈRE',
  // Prototype : jamais indexable, jamais partageable en aperçu.
  robots: { index: false, follow: false, nocache: true },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ÉPHÉMÈRE' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0c',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={sans.variable}>
      <body className="antialiased">
        <StoreProvider>
          <PhoneShell>
            <Gate>{children}</Gate>
          </PhoneShell>
        </StoreProvider>
      </body>
    </html>
  )
}
