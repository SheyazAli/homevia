import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Room for 5 photos of 5 MB each in the sell form.
    serverActions: { bodySizeLimit: '30mb' },
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
