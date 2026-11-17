import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "FoodIQ | Know What's Inside - Indian Packaged Food Transparency",
  description:
    'FoodIQ helps consumers review packaged-food ingredients, allergens, and nutrition reported in Open Food Facts, with health context linked to public guidance.',
  keywords: [
    'FoodIQ',
    'FSSAI label transparency',
    'Indian packaged food nutrition',
    'food ingredient transparency',
    'packaged food nutrition India',
    'barcode food scanner India',
    'Open Food Facts product search',
  ],
  authors: [{ name: 'FoodIQ' }],
  verification: {
    google: 'sH4sKhBMUnvnEvz9e6P6Myq7pxj4uW9JzmgSFb6XuIA',
  },
  icons: {
    icon: '/foodiq-logo.png',
    apple: '/foodiq-logo.png',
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
      </head>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
