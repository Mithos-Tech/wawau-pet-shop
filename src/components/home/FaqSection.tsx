import { getFaqs } from '@/src/services/contentService';
import { Accordion } from '@/src/components/ui/Accordion';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export function FaqSection() {
  const faqs = getFaqs();

  return (
    <section aria-labelledby="faq-heading" className="bg-base py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="grid gap-8 md:gap-10 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-4 space-y-3">
            <SectionLabel index="11" label="Preguntas frecuentes" />
            <h2
              id="faq-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Dudas comunes antes de venir.
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Si necesitas orientación veterinaria o atención clínica, acude siempre con tu médico veterinario de confianza.
            </p>
          </div>

          <div className="md:col-span-7 lg:col-span-8">
            <Accordion items={faqs} />
          </div>
        </div>
      </div>
    </section>
  );
}
