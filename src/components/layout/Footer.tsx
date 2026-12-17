import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Mail, MessageCircle, PawPrint, Phone } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { getDistricts } from '@/src/services/catalogService';
import { resetLocalDemoDb } from '@/src/services/localDb';
import { useCartStore } from '@/src/store/cartStore';
import { useToastStore } from '@/src/store/toastStore';

export function Footer() {
  const showToast = useToastStore((state) => state.showToast);
  const clearCart = useCartStore((state) => state.clearCart);
  const districts = getDistricts();

  const handleResetDemo = () => {
    resetLocalDemoDb();
    clearCart();
    showToast('Datos demo restablecidos (stock, pedidos, citas y reclamos reiniciados).', 'info');
  };

  const handleInertContact = () => {
    showToast(BRAND.demoContactToast, 'info');
  };

  return (
    <footer className="relative bg-primary text-white">
      {/* Silueta sutil de patitas asomando sobre el borde del footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 sm:right-20 -top-7 hidden sm:flex items-end gap-3 text-primary"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-t-full bg-primary text-white/90 shadow-xs">
          <PawPrint className="h-5 w-5" />
        </span>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Bloque principal izquierdo estilo Tubwell */}
          <div className="lg:col-span-5 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-display text-2xl font-semibold text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-primary">
                <PawPrint className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{BRAND.name}</span>
            </Link>

            <h2
              className="font-display font-semibold text-white leading-[1.06] max-w-sm"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
            >
              Nos vemos en el estudio en Lima.
            </h2>

            <p className="text-sm text-white/85 max-w-sm leading-relaxed">
              {BRAND.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/grooming"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-base transition-colors whitespace-nowrap"
              >
                <span>Reservar baño</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleInertContact}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleInertContact}
                aria-label="Teléfono de demostración (deshabilitado)"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white hover:bg-white/20 cursor-pointer transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleInertContact}
                aria-label="Correo de demostración (deshabilitado)"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white hover:bg-white/20 cursor-pointer transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Explora */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs text-white/75">Explorar</h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <Link to="/tienda" className="hover:underline underline-offset-4">
                  Tienda
                </Link>
              </li>
              <li>
                <Link to="/grooming" className="hover:underline underline-offset-4">
                  Grooming
                </Link>
              </li>
              <li>
                <Link to="/diario" className="hover:underline underline-offset-4">
                  Diario
                </Link>
              </li>
              <li>
                <Link to="/cuenta" className="hover:underline underline-offset-4">
                  Mi cuenta
                </Link>
              </li>
              <li>
                <Link to="/carrito" className="hover:underline underline-offset-4">
                  Carrito
                </Link>
              </li>
            </ul>
          </div>

          {/* Horario y distritos */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-xs text-white/75">Horario y cobertura</h3>
            <div className="space-y-1 text-sm text-white/90">
              {BRAND.hours.map((slot) => (
                <p key={slot.label}>
                  <span className="text-white/75">{slot.label}:</span> {slot.value}
                </p>
              ))}
              <p className="pt-1 text-xs text-white/75">{BRAND.studioAddress}</p>
            </div>
            <p className="pt-2 text-xs leading-relaxed text-white/80">
              {districts.map((d) => d.name).join(' · ')}
            </p>
            <p className="font-mono text-xs text-wawau-lime">
              Envío gratis desde S/ 150.00
            </p>
          </div>

          {/* Legal y Libro de Reclamaciones */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs text-white/75">Legal</h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <Link to="/legal/terminos" className="hover:underline underline-offset-4">
                  Términos
                </Link>
              </li>
              <li>
                <Link to="/legal/privacidad" className="hover:underline underline-offset-4">
                  Privacidad
                </Link>
              </li>
              <li>
                <Link to="/legal/cambios" className="hover:underline underline-offset-4">
                  Cambios
                </Link>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/libro-de-reclamaciones"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-3.5 py-2.5 text-xs font-medium text-white hover:bg-white/25 transition-colors"
              >
                <BookOpenCheck className="h-4 w-4 text-sun shrink-0" aria-hidden="true" />
                <span>Libro de Reclamaciones</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-white/20 pt-6 text-xs text-white/90">
          <p>{BRAND.demoNotice}</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleResetDemo}
              className="font-mono text-[0.7rem] text-white/75 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Restablecer demo
            </button>
            <p className="font-mono">
              {BRAND.name} · {BRAND.city}
            </p>
          </div>
        </div>
      </div>

      {/* Nombre de marca enorme y recortado estilo editorial Framer */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-2 pt-2 -mb-[0.19em]"
      >
        <p className="font-display text-center font-bold tracking-tighter text-white/18 leading-[0.82] text-[clamp(3.6rem,16.5vw,14rem)] whitespace-nowrap">
          {BRAND.wordmarkUpper}
        </p>
      </div>
    </footer>
  );
}
