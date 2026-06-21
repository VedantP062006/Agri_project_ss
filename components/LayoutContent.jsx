'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';
import ToastContainer from '@/components/Toast';
import Providers from '@/lib/providers';

export default function LayoutContent({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <div className="admin-body">{children}</div>;
  }

  return (
    <Providers>
      <Navbar />
      <CartSidebar />
      <ToastContainer />
      <main>{children}</main>
      <Footer />
    </Providers>
  );
}
