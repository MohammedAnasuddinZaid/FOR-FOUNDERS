// @ts-check

/**
 * NexusHR AI — Root Next.js Configuration
 *
 * This file is a placeholder for the root-level Next.js configuration.
 * Each Next.js application within the monorepo (apps/frontend, apps/docs)
 * has its own next.config.js. This root config can be used for shared
 * plugin setup or as a reference base.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,

  swcMinify: true,

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  experimental: {
    optimizePackageImports: [
      '@nexushr/ui',
      '@nexushr/shared',
      'lucide-react',
      'date-fns',
    ],
  },

  transpilePackages: [
    '@nexushr/ai',
    '@nexushr/config',
    '@nexushr/shared',
    '@nexushr/ui',
  ],

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },

  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
      ],
    },
  ],
};

module.exports = nextConfig;
