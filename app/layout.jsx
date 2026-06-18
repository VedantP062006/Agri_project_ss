import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';

export const metadata = {
  title: 'R.N. Agritech Services - Landscape Gardening & Agricultural Consultancy',
  description: 'Professional Landscape Gardening & Agricultural Consultancy Services in Pune',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="shortcut icon" href="/assets/leaf-solid-full.svg" type="image/x-icon" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css"
        />
      </head>
      <body>
        <Navbar />
        <CartSidebar />
        
        {/* The 'children' prop is whatever page the user is currently on */}
        <main>{children}</main>
        
        <Footer />
      </body>
    </html>
  );
}