import type { MetadataRoute } from 'next'

/**
 * Installable en PWA — c'est la seule voie de distribution possible :
 * l'App Store et le Play Store interdisent tous deux le contenu adulte.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ÉPHÉMÈRE',
    short_name: 'ÉPHÉMÈRE',
    description: 'Un drop par jour. Effacé au bout de 24 h.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#08070a',
    theme_color: '#08070a',
    categories: ['social'],
  }
}
