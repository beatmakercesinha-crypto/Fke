import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Painel Multimídia | IA Detector & Forense',
  description: 'Painel multimídia para análise de autenticidade e detecção de IA em imagens, áudios e vídeos.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
