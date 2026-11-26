import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'githubtest',
  description: 'A modern, responsive calculator built with Next.js 15 and Tailwind CSS',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-slate-950 text-slate-100 flex items-center justify-center font-sans antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
