import { ArrowLeft, PawPrint } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export default function NotFoundPage() {
  return (
    <section className="bg-base py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <Card tone="lila" className="p-8 sm:p-12 space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <PawPrint className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex justify-center">
              <SectionLabel index="404" label="Página no encontrada" />
            </div>
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Esta huella no lleva a ningún rincón.
            </h1>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              La ruta que buscas no existe o cambió de lugar. Puedes volver al inicio o explorar la tienda y el estudio de grooming.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button to="/">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Volver al inicio</span>
              </Button>
              <Button to="/tienda" variant="outline">
                Ir a la tienda
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
