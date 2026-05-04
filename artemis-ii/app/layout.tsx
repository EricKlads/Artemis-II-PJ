import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Artemis II Mission Dashboard',
  description: 'NASA Artemis II 3D Mission Visualization - Interactive mission control dashboard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#010408] overflow-hidden antialiased scanlines vignette">
        {children}
      </body>
    </html>
  );
}
