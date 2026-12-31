import type { NextConfig } from "next";

// Keep q=0 clients on Next's normal gzip/identity response.
const acceptsBrotli = [{
  type: 'header' as const,
  key: 'accept-encoding',
  value: '(?:^|.*,\\s*)br\\s*(?:;\\s*q=(?:1(?:\\.0*)?|0\\.(?!0+(?:\\s*(?:,|$)))\\d+))?\\s*(?:,.*)?',
}];
// Vercel's CDN negotiates compression itself; custom .br rewrites are only for
// self-hosted `next start`, where the exact-byte sidecars are served by Next.
const serveBrotli = process.env.NODE_ENV === 'production' && process.env.VERCEL !== '1';

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // Avoid exhausting memory when Windows starts one page worker per CPU.
  experimental: { cpus: 2 },
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 160, 240, 256, 288, 320, 384, 480, 560],
    qualities: [75, 90],
    localPatterns: [{ pathname: '/**', search: '' }],
  },
  async headers() {
    return [...['/images/responsive/:path*', '/images/hero-delivery/:path*'].map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    })), ...['/images/menu-photos/:path*', '/images/story/:path*'].map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' }],
    })), ...(serveBrotli ? (['js', 'css'] as const).map(extension => ({
      source: `/_next/static/:path*.${extension}`,
      has: acceptsBrotli,
      headers: [
        { key: 'Content-Encoding', value: 'br' },
        { key: 'Content-Type', value: extension === 'js' ? 'application/javascript; charset=utf-8' : 'text/css; charset=utf-8' },
        { key: 'Vary', value: 'Accept-Encoding' },
      ],
    })) : [])];
  },
  async rewrites() {
    // Development chunks are generated on demand and have no .br sidecars.
    if (!serveBrotli) return [];
    return { beforeFiles: [{
      source: '/_next/static/:path*.:extension(js|css)',
      has: acceptsBrotli,
      destination: '/_next/static/:path*.:extension.br',
    }] };
  },
  async redirects() {
    return ['/healthy-meals/:path*', '/meal-plans/:path*', '/healthy-choices/:path*'].map((source) => ({ source, destination: '/cafe-menu', permanent: true }));
  },
};

export default nextConfig;
