import './globals.css';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'Contract Management Platform',
  description: 'Manage blueprints and contracts with lifecycle tracking',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
