import '../portfolio.css';

export const metadata = {
  metadataBase: new URL('https://www.shivanshsaxena.dev'),
  title: 'Shivansh Saxena — Full Stack Developer & AI Engineer',
  description: 'Shivansh Saxena — full-stack developer and AI engineer. Explore my work, experience, and freelance services in an original voxel world.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Shivansh Saxena | Developer & AI Engineer',
    description: 'Explore two perspectives on my work: hire me or build something together.',
    type: 'website', url: '/',
  },
};
export const viewport = { themeColor: '#101916', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-mode="job" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
