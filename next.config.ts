import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // Avoid exhausting memory when Windows starts one page worker per CPU.
  experimental: { cpus: 2 },
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 160, 240, 256, 288, 320, 384, 480, 560],
    qualities: [75, 90],
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/images/menu-hd/**', search: '?v=single-piece' },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [{
      source: '/images/responsive/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }];
  },
  async redirects() {
    return ['/healthy-meals/:path*', '/meal-plans/:path*', '/healthy-choices/:path*'].map((source) => ({ source, destination: '/cafe-menu', permanent: true }));
  },
};

export default nextConfig;
