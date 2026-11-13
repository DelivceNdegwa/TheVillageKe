import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // no Next.js badge in the corner while developing
  devIndicators: false,
  // photos and the brand files are kept by the browser for a week, then refreshed in the background
  async headers() {
    const week = 'public, max-age=604800, stale-while-revalidate=2592000';
    return [
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: week }] },
      { source: '/brand/:path*', headers: [{ key: 'Cache-Control', value: week }] },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};

export default nextConfig;
