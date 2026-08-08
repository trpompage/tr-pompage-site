import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Prototype : aucune image distante, tout le media est genere en CSS/SVG.
  images: { remotePatterns: [] },
  // L'app vit dans un sous-dossier du depot TR Pompage : on borne la racine
  // pour que Next ignore le lockfile du site vitrine.
  outputFileTracingRoot: __dirname,
}

export default nextConfig
