/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 404 único para os dois layouts raiz (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Endereços antigos: a página única do jogo virou a versão em texto, e a prévia virou o próprio jogo.
  async redirects() {
    const read = [{ type: 'query', key: 'modo', value: 'leitura' }];
    return [
      { source: '/', has: read, destination: '/jogo/texto', permanent: false },
      { source: '/jogo', has: read, destination: '/jogo/texto', permanent: false },
      { source: '/jogo/previa', destination: '/jogo', permanent: false },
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
