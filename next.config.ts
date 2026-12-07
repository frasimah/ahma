import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/bureau.html',
        destination: '/bureau',
        permanent: true,
      },
      {
        source: '/method.html',
        destination: '/method',
        permanent: true,
      },
      {
        source: '/projects.html',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/ahma-dom.html',
        destination: '/ahma-dom',
        permanent: true,
      },
      {
        source: '/media.html',
        destination: '/media',
        permanent: true,
      },
      {
        source: '/privacy.html',
        destination: '/privacy',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
