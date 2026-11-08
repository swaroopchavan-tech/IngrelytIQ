import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "NutriScan | Know What's Inside - Indian Packaged Food Transparency",
  description:
    'NutriScan empowers Indian consumers to decode packaged food labels, detect hidden sugars, uncover industrial palm oil, and verify FSSAI nutrition claims with zero corporate bias.',
  keywords: [
    'NutriScan',
    'FSSAI label transparency',
    'Indian packaged food nutrition',
    'palm oil detector',
    'hidden sugars India',
    'barcode food scanner India',
    'ICMR NIN dietary guidelines',
  ],
  authors: [{ name: 'NutriScan' }],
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
      </head>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
