import type { Metadata } from 'next';
import { Caveat_Brush, Cinzel, Cormorant_Garamond, Oswald } from 'next/font/google';
import './globals.css';

const brush = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-brush' });
const serif = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-serif' });
const label = Oswald({ weight: ['500', '600'], subsets: ['latin'], variable: '--font-label' });
const epic = Cinzel({ weight: ['700', '900'], subsets: ['latin'], variable: '--font-epic' }); // the game's title

const description = 'A troll platformer up the great waterfall. Every level lies. Nobody knows what waits at the top. An unofficial fan game.';

export const metadata: Metadata = {
  metadataBase: new URL('https://level-baahubali.live'),
  title: 'Level Baahubali',
  description,
  alternates: { canonical: '/' },
  openGraph: { title: 'Level Baahubali', description, url: '/', siteName: 'Level Baahubali', images: [{ url: '/og.jpg', width: 1200, height: 675 }], type: 'website' },
  twitter: { card: 'summary_large_image', title: 'Level Baahubali', description, images: ['/og.jpg'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${brush.variable} ${serif.variable} ${label.variable} ${epic.variable}`}>
      <head>
        {/* the first screen's art, fetched with the page instead of after the game boots */}
        <link rel="preload" as="image" href="/assets/start-bg.webp?v=2" type="image/webp" />
        <link rel="preload" as="image" href="/assets/bg-mid.webp" type="image/webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
