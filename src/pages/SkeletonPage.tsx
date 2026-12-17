import { useParams } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

interface SkeletonPageProps {
  code: string;
  title: string;
  subtitle: string;
  pastel?: 'lila' | 'durazno' | 'menta';
}

export default function SkeletonPage({
  code,
  title,
  subtitle,
  pastel = 'lila',
}: SkeletonPageProps) {
  const params = useParams();
  const dynamicSlug = params.slug;

  return (
    <section className="bg-base py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <SectionLabel index={code} label={BRAND.name} />
          <h1
            className="font-display font-semibold text-ink"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            {title}
          </h1>
          <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
            {subtitle}
          </p>
          {dynamicSlug ? (
            <p className="font-mono text-xs text-ink-soft">
              Referencia: {dynamicSlug}
            </p>
          ) : null}

          <Card tone={pastel} className="p-8 sm:p-10 space-y-5">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <Construction className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-2xl font-semibold text-ink">
              Próximamente en la siguiente fase
            </p>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Esta vista ya forma parte de la arquitectura de rutas del sitio y se completará en los siguientes bloques de implementación.
            </p>
            <div className="pt-2">
              <Button to="/" variant="secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Volver al inicio</span>
              </Button>
            </div>
          </Card>

          {/* Esqueleto visual limpio */}
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3 pt-4">
            <div className="h-28 rounded-[20px] border border-border bg-surface/70" />
            <div className="h-28 rounded-[20px] border border-border bg-surface/70" />
            <div className="h-28 rounded-[20px] border border-border bg-surface/70" />
          </div>
        </div>
      </div>
    </section>
  );
}
