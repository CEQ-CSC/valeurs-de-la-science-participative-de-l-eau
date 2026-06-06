/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimisation des images (si besoin futur d'un logo)
  images: {
    remotePatterns: [],
  },
  // Stricte mode React pour détecter les problèmes de rendu
  reactStrictMode: true,
};

module.exports = nextConfig;
