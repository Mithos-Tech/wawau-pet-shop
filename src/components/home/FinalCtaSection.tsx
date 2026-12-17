import { ArrowRight } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export function FinalCtaSection() {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-durazno/45 py-20 sm:py-28 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <div className="flex justify-center">
            <SectionLabel index="12" label="Tu siguiente visita" />
          </div>
          <h2
            id="final-cta-heading"
            className="font-display font-semibold text-ink leading-[1.08]"
            style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.5rem)' }}
          >
            ¿Listos para un baño sin apuros o reponer su alimento hoy?
          </h2>
          <p className="mx-auto max-w-xl text-base sm:text-lg text-ink-soft leading-relaxed">
            Elige su horario de grooming en Miraflores o arma tu pedido con envío el mismo día en Lima.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button to="/grooming" size="lg">
              Reservar baño
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button to="/tienda" variant="outline" size="lg">
              Ver tienda
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
