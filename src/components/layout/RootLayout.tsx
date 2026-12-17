import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CartDrawer } from '@/src/components/cart/CartDrawer';
import { DemoBanner } from '@/src/components/ui/DemoBanner';
import { ToastViewport } from '@/src/components/ui/Toast';
import { FloatingWhatsApp } from '@/src/components/layout/FloatingWhatsApp';
import { Footer } from '@/src/components/layout/Footer';
import { Navbar } from '@/src/components/layout/Navbar';

export function RootLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-base text-ink">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>
      <DemoBanner />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
      <ToastViewport />
    </div>
  );
}
