/** @type {import('next').NextConfig} */
// Export statico per GitHub Pages: il sito vive sotto /gestionale-multi-categoria.
// In sviluppo il basePath è vuoto; si può forzare con NEXT_PUBLIC_BASE_PATH.
const isProd = process.env.NODE_ENV === 'production';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isProd ? '/gestionale-multi-categoria' : '');

const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
