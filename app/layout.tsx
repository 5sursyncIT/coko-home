import type { Metadata } from 'next';
import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coko-home.sn';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-archivo',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Coko-Home — Matériaux de second œuvre au Sénégal',
    template: '%s | Coko-Home',
  },
  description:
    'Importateur direct de portes, fenêtres, carrelage et sanitaires. Devis WhatsApp rapide à Dakar et au Sénégal.',
  openGraph: {
    type: 'website',
    locale: 'fr_SN',
    siteName: 'Coko-Home',
    url: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${archivo.variable} ${inter.variable} ${jetbrains.variable}`}>
      {/* suppressHydrationWarning : tolère les attributs injectés par les extensions
          navigateur (ex. ColorZilla `cz-shortcut-listen`, Grammarly, etc.) qui causent
          de faux mismatchs sur <body>. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
