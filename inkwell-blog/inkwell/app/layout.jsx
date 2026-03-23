import './globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'Inkwell — Share Your Stories',
  description: 'A place to write, share, and discover stories that matter.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: 'DM Sans, sans-serif',
              background: '#1c1917',
              color: '#faf8f3',
              borderRadius: '4px',
            },
          }}
        />
      </body>
    </html>
  );
}
