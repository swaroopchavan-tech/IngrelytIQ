import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://ingrelytiq.netlify.app';
const siteDescription =
  'IngrelytIQ helps consumers review packaged-food ingredients, allergens, and nutrition reported in Open Food Facts, with health context linked to public guidance.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "IngrelytIQ | Know What's Inside - Indian Packaged Food Transparency",
  description: siteDescription,
  applicationName: 'IngrelytIQ',
  keywords: [
    'IngrelytIQ',
    'FSSAI label transparency',
    'Indian packaged food nutrition',
    'food ingredient transparency',
    'packaged food nutrition India',
    'barcode food scanner India',
    'Open Food Facts product search',
  ],
  authors: [{ name: 'IngrelytIQ' }],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'IngrelytIQ',
    title: "IngrelytIQ | Know What's Inside - Indian Packaged Food Transparency",
    description: siteDescription,
  },
  twitter: {
    card: 'summary',
    title: "IngrelytIQ | Know What's Inside - Indian Packaged Food Transparency",
    description: siteDescription,
  },
  verification: {
    google: 'sH4sKhBMUnvnEvz9e6P6Myq7pxj4uW9JzmgSFb6XuIA',
  },
  icons: {
    icon: '/ingrelytiq-logo.png',
    apple: '/ingrelytiq-logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8554048329919223"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'IngrelytIQ',
              url: siteUrl,
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
