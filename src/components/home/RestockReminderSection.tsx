import { BellRing, CheckCircle2, MessageCircle, Truck } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { useToastStore } from '@/src/store/toastStore';
import { Button } from '@/src/components/ui/Button';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const REMINDER_PERKS = [
  'Aviso amable 5 días antes',
  'Sin suscripciones forzadas',
  'Envío el mismo día en Lima',
  'Confirmas solo con un “Sí”',
] as const;

export function RestockReminderSection() {
  const showToast = useToastStore((state) => state.showToast);

  return (
    <section aria-labelledby="restock-heading" className="bg-menta/35 py-16 md:py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="overflow-hidden rounded-[30px] bg-ink text-surface shadow-[var(--shadow-lift)]">
          {/* Parte superior en índigo profundo */}
          <div className="grid items-center gap-8 p-7 sm:p-9 md:p-10 lg:p-12 md:grid-cols-12">
            <div className="md:col-span-6 space-y-4">
              <SectionLabel index="08" label="Reposición programada" className="text-wawau-lime [&>span:first-child]:text-white" />
              <h2
                id="restock-heading"
                className="font-display font-semibold text-white"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Te avisamos por WhatsApp antes que se acabe su bolsa.
              </h2>
              <p className="text-sm sm:text-base text-surface/80 leading-relaxed max-w-lg">
                Calculamos cuánto dura su saco según su peso y te escribimos días antes para que no te quedes sin croquetas un domingo por la noche.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  variant="primary"
                  onClick={() => showToast(BRAND.demoContactToast, 'info')}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Activar recordatorio demo</span>
                </Button>
                <Button
                  to="/tienda"
                  variant="outline"
                  className="bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white hover:border-white/40"
                >
                  Ver alimentos
                </Button>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur-xs space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-wawau-turquoise text-ink">
                      <BellRing className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-wawau-turquoise">Mensaje de ejemplo</p>
                      <p className="font-semibold text-white">Croquetas pollo y arroz · 7.5 kg</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-xs text-white">
                    Día 26
                  </span>
                </div>

                <p className="rounded-2xl bg-surface text-ink p-4 text-sm leading-relaxed">
                  “Hola, somos Wawau. Según tu último pedido, a Milo le quedan unos 5 días de croquetas. ¿Te enviamos otra bolsa a Miraflores hoy en la tarde?”
                </p>
              </div>
            </div>
          </div>

          {/* Barra inferior dividida estilo Tubwell (blanco + acento amarillo sun) */}
          <div className="grid gap-3 bg-surface/95 p-4 sm:p-5 md:grid-cols-12 text-ink">
            <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center rounded-2xl bg-base px-5 py-4 border border-border">
              <p className="font-mono text-xs text-ink-soft mb-2.5">
                Cómo funciona el aviso
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {REMINDER_PERKS.map((perk) => (
                  <span key={perk} className="inline-flex items-center gap-2 text-sm text-ink">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>{perk}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between rounded-2xl bg-sun p-5 text-ink">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium">Delivery en Lima</span>
                <Truck className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-xl font-semibold leading-tight">
                Envío gratis desde S/ 150.00
              </p>
              <p className="mt-1 text-xs text-ink/80">
                Tarifas entre S/ 8.00 y S/ 13.00 en 18 distritos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
