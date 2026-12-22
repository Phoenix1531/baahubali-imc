import type { Metadata } from 'next';
import { Caveat_Brush, Cormorant_Garamond, Oswald } from 'next/font/google';
import './globals.css';

const brush = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-brush' });
const serif = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-serif' });
const label = Oswald({ weight: ['500', '600'], subsets: ['latin'], variable: '--font-label' });

export const metadata: Metadata = {
  title: 'BAAHUBALI: THE IMPOSSIBLE CLIMB',
  description: 'She is somewhere above the clouds. Keep climbing. An unofficial fan-game prototype.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${brush.variable} ${serif.variable} ${label.variable}`}>
      <body>{children}</body>
    </html>
  );
}
