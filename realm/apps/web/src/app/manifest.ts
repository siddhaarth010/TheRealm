import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'REALM VTT',
    short_name: 'REALM',
    description: 'A modern, mobile-first virtual tabletop and campaign manager.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0f',
    theme_color: '#0a0a0f',
    icons: [
      {
        src: '/realm-icon.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/realm-icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
