import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: 'MockInterviewAI',
  description: 'AI-powered mock interviews to help you land your dream job.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='32' height='32' fill='%23ffffff'/%3E%3Crect x='6' y='4' width='16' height='24' fill='%23f8f9fa' stroke='%23e9ecef' stroke-width='1'/%3E%3Crect x='6' y='4' width='16' height='5' fill='%236c757d'/%3E%3Cline x1='8' y1='12' x2='20' y2='12' stroke='%236c757d' stroke-width='1'/%3E%3Cline x1='8' y1='15' x2='18' y2='15' stroke='%236c757d' stroke-width='1'/%3E%3Cline x1='8' y1='18' x2='20' y2='18' stroke='%236c757d' stroke-width='1'/%3E%3Cline x1='8' y1='21' x2='16' y2='21' stroke='%236c757d' stroke-width='1'/%3E%3Ccircle cx='24' cy='8' r='6' fill='%232563eb'/%3E%3Ctext x='24' y='12' text-anchor='middle' fill='white' font-family='Arial' font-size='8' font-weight='bold'%3EAI%3C/text%3E%3C/svg%3E" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased h-full">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
