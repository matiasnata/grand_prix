import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Grand Prix Master — Resultados Oficiales de Natación',
  description:
    'Visualizador interactivo de resultados del torneo de natación Grand Prix Master desde reportes de HY-TEK Meet Manager 7.0.',
  icons: {
    icon: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a2647',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-cyan-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
