import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

export const metadata: Metadata = {
  title: 'AI Jobz — Intelligent Hiring Platform',
  description: 'AI-powered resume screening, ATS scoring, and candidate ranking platform. Built for modern recruiting teams.',
  keywords: 'AI recruiting, ATS, resume screening, job matching, hiring platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'hsl(240 10% 8%)',
                color: '#f8fafc',
                border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: '0.75rem',
                boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
                fontSize: '0.875rem',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
