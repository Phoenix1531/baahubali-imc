import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

initOpenNextCloudflareForDev(); // `next dev` gets the D1 binding (a local copy under .wrangler/)

const nextConfig: NextConfig = {
  devIndicators: false, // keeps dev screenshots identical to the live site
  async headers() {
    return [
      {
        // game art: cache for a day. When art changes, bump its ?v= in manifest.json (and the preload in layout.tsx);
        // the manifest itself is not cached, so players pick up the new URL on their next visit.
        source: '/assets/:file(.*\\.webp)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ];
  },
};

export default nextConfig;
