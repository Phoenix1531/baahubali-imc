import type { Metadata } from 'next';
import { Caveat_Brush, Cormorant_Garamond, Oswald } from 'next/font/google';
import './globals.css';

const brush = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-brush' });
const serif = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-serif' });
const label = Oswald({ weight: ['500', '600'], subsets: ['latin'], variable: '--font-label' });

export const metadata: Metadata = {
  title: 'Level Baahubali',
  description: 'A troll-platformer climb up the waterfall. Every level lies. Nobody knows what waits at the top. An unofficial fan game.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${brush.variable} ${serif.variable} ${label.variable}`}>
      <head>
        {/* the first screen's art, fetched with the page instead of after the game boots */}
        <link rel="preload" as="image" href="/assets/start-bg.webp" type="image/webp" />
        <link rel="preload" as="image" href="/assets/bg-mid.webp" type="image/webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
