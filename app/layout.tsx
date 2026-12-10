import './globals.css'
import type { Metadata, Viewport } from 'next'

const titre = 'Harold Pronos : codes promo paris sportifs'
const description = 'Les meilleures offres de bienvenue des bookmakers partenaires, avec leur code promo à copier en un clic.'

export const metadata: Metadata = {
  title: titre,
  description,
  openGraph: { title: titre, description, type: 'website', images: ['/logo.png'], locale: 'fr_FR' },
  twitter: { card: 'summary', title: titre, description, images: ['/logo.png'] },
}

export const viewport: Viewport = { themeColor: '#050E08', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
