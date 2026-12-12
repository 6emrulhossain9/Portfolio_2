import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { person } from '@/lib/content';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#060823',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: `PLAINTEXT — ${person.displayName}`,
  description: `Immersive 3D portfolio of ${person.name}, ${person.headline}`,
  openGraph: {
    title: `PLAINTEXT — ${person.displayName}`,
    description: `Immersive 3D portfolio of ${person.name}, ${person.headline}`,
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: `PLAINTEXT — ${person.displayName}`,
    description: `Immersive 3D portfolio of ${person.name}, ${person.headline}`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
