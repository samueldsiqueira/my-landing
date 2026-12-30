/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 404 único para os dois layouts raiz (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // O jogo morava em "/": o endereço antigo da página única continua funcionando.
  async redirects() {
    return [
      { source: '/', has: [{ type: 'query', key: 'modo', value: 'leitura' }], destination: '/jogo', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

export default nextConfig;
