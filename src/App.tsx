import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { ProtectedRoute } from '@/src/components/layout/ProtectedRoute';
import { RootLayout } from '@/src/components/layout/RootLayout';
import { expireStaleAppointments } from '@/src/services/localDb';
import { useCartStore } from '@/src/store/cartStore';

const loadMotionFeatures = () =>
  import('@/src/lib/motionFeatures').then((m) => m.default);

const HomePage = lazy(() => import('@/src/pages/HomePage'));
const ShopPage = lazy(() => import('@/src/pages/ShopPage'));
const ProductDetailPage = lazy(() => import('@/src/pages/ProductDetailPage'));
const CartPage = lazy(() => import('@/src/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/src/pages/CheckoutPage'));
const OrderDetailPage = lazy(() => import('@/src/pages/OrderDetailPage'));
const GroomingPage = lazy(() => import('@/src/pages/GroomingPage'));
const AppointmentDetailPage = lazy(() => import('@/src/pages/AppointmentDetailPage'));
const AccountPage = lazy(() => import('@/src/pages/AccountPage'));
const JournalPage = lazy(() => import('@/src/pages/JournalPage'));
const JournalArticlePage = lazy(() => import('@/src/pages/JournalArticlePage'));
const LegalPage = lazy(() => import('@/src/pages/LegalPage'));
const ComplaintsPage = lazy(() => import('@/src/pages/ComplaintsPage'));
const SkeletonPage = lazy(() => import('@/src/pages/SkeletonPage'));
const NotFoundPage = lazy(() => import('@/src/pages/NotFoundPage'));

function RouteLoader() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-24">
      <div className="h-8 w-44 rounded-full bg-border/60 animate-pulse" />
      <div className="mt-6 h-12 w-2/3 rounded-2xl bg-border/50 animate-pulse" />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    useCartStore.getState().revalidateAgainstStock();
    expireStaleAppointments();
  }, []);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<RootLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/tienda" element={<ShopPage />} />
                <Route path="/producto/:slug" element={<ProductDetailPage />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/pedido/:code" element={<OrderDetailPage />} />
                <Route path="/grooming" element={<GroomingPage />} />
                <Route path="/cita/:code" element={<AppointmentDetailPage />} />
                <Route
                  path="/cuenta"
                  element={
                    <ProtectedRoute requiredRole="customer" title="Mi cuenta">
                      <AccountPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/diario" element={<JournalPage />} />
                <Route path="/diario/:slug" element={<JournalArticlePage />} />
                <Route path="/legal/terminos" element={<LegalPage doc="terminos" />} />
                <Route path="/legal/privacidad" element={<LegalPage doc="privacidad" />} />
                <Route path="/legal/cambios" element={<LegalPage doc="cambios" />} />
                <Route path="/libro-de-reclamaciones" element={<ComplaintsPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRole="admin" title="Panel administrativo">
                      <SkeletonPage
                        code="09"
                        title="Panel administrativo"
                        subtitle="Gestión interna de catálogo, pedidos y agenda del salón."
                        pastel="durazno"
                      />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </MotionConfig>
    </LazyMotion>
  );
}
