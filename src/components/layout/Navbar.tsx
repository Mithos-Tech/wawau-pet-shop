import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Menu, PawPrint, ShoppingBag, User, X } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { cn } from '@/src/lib/format';
import { selectCartCount, useCartStore } from '@/src/store/cartStore';
import { Button } from '@/src/components/ui/Button';

const NAV_LINKS = [
  { to: '/tienda', label: 'Tienda' },
  { to: '/grooming', label: 'Grooming' },
  { to: '/diario', label: 'Diario' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cartCount = useCartStore(selectCartCount);
  const openDrawer = useCartStore((state) => state.openDrawer);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-border/80 bg-base/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zona 1: Logo */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
              <PawPrint className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{BRAND.name}</span>
          </Link>

          {/* Zona 2: Enlaces centrales */}
          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'text-[0.9375rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 underline-offset-8',
                    isActive
                      ? 'text-primary underline decoration-2'
                      : 'text-ink-soft hover:text-ink hover:underline',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zona 3: Cuenta, Carrito y CTA principal */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/cuenta"
              aria-label="Mi cuenta"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/5 transition-colors"
            >
              <User className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir carrito de compras, ${cartCount} artículos`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/5 transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[0.6875rem] font-medium text-white tabular-nums">
                  {cartCount}
                </span>
              ) : null}
            </button>

            <div className="hidden sm:block">
              <Button to="/grooming" size="sm">
                Reservar baño
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-ink cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen ? (
          <m.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-base p-6 md:hidden"
          >
            <div className="flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2.5 font-display text-xl font-semibold text-ink"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
                  <PawPrint className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{BRAND.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Menú móvil" className="flex flex-col gap-4 py-8">
              <Link
                to="/"
                className="font-display text-3xl font-semibold text-ink hover:text-primary transition-colors"
              >
                Inicio
              </Link>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="font-display text-3xl font-semibold text-ink hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/cuenta"
                className="font-display text-3xl font-semibold text-ink hover:text-primary transition-colors"
              >
                Mi cuenta
              </Link>
              <Link
                to="/carrito"
                className="font-display text-3xl font-semibold text-ink hover:text-primary transition-colors"
              >
                Carrito ({cartCount})
              </Link>
            </nav>

            <div className="space-y-4 border-t border-border pt-6">
              <Button to="/grooming" size="lg" className="w-full">
                Reservar baño
              </Button>
              <p className="text-center font-mono text-xs text-ink-soft">
                {BRAND.demoNotice}
              </p>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
