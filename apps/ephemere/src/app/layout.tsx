import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { StoreProvider } from '@/lib/store'
import { PhoneShell } from '@/components/shell/PhoneShell'
import { Gate } from '@/components/shell/Gate'

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-display',
  display: 'swap',
})

const sans = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ÉPHÉMÈRE — prototype',
  description: 'Mini-app de diffusion privée : un drop par jour, effacé au bout de 24 h. Prototype, données fictives.',
  applicationName: 'ÉPHÉMÈRE',
  // Prototype : jamais indexable, jamais partageable en aperçu.
  robots: { index: false, follow: false, nocache: true },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ÉPHÉMÈRE' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#08070a',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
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
