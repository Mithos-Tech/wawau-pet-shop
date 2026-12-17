import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { getJournalArticleBySlug, getJournalArticles } from '@/src/services/contentService';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export default function JournalArticlePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const article = getJournalArticleBySlug(slug);
  const allArticles = getJournalArticles();

  if (!article) {
    return (
      <section className="bg-base py-16 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <BookOpen className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Artículo no encontrado
            </h1>
            <p className="text-sm sm:text-base text-ink-soft">
              Esta nota no existe o fue movida. Puedes revisar todas las guías en el diario.
            </p>
            <Button to="/diario">Volver al diario</Button>
          </Card>
        </div>
      </section>
    );
  }

  const related = allArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  return (
    <article className="bg-base py-10 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-12">
        <div className="max-w-3xl space-y-5">
          <Link
            to="/diario"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al diario
          </Link>

          <SectionLabel index="07" label={article.category} />

          <h1
            className="font-display font-semibold text-ink"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-ink-soft">
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readMinutes} min de lectura</span>
            {article.tags.map((tag) => (
              <Pill key={tag} variant="neutral">
                {tag}
              </Pill>
            ))}
          </div>
        </div>

        <div className="aspect-[16/9] max-w-4xl overflow-hidden rounded-[28px] border border-border shadow-[var(--shadow-soft)]">
          <ImageWithFallback
            src={article.image}
            alt={article.title}
            fallbackLabel={article.category}
            pastel={article.pastel}
            variant="blog"
            priority
          />
        </div>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Tabla de contenidos */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <Card tone="surface" className="p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-wider text-ink-soft">
                En esta nota
              </h2>
              <nav aria-label="Tabla de contenidos">
                <ol className="space-y-2.5 text-sm">
                  {article.sections.map((sec, idx) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className="flex items-baseline gap-2 text-ink hover:text-primary transition-colors"
                      >
                        <span className="font-mono text-xs text-primary">0{idx + 1}.</span>
                        <span>{sec.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="border-t border-border pt-4">
                <Button to={article.cta.to} size="sm" className="w-full">
                  {article.cta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          </aside>

          {/* Contenido principal */}
          <div className="lg:col-span-8 max-w-2xl space-y-8">
            <p className="text-lg text-ink leading-relaxed font-medium">
              {article.excerpt}
            </p>

            {article.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-base text-ink-soft leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            <Card tone="lila" className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-lg font-semibold text-ink">
                  Nota práctica, no veterinaria
                </p>
                <p className="text-xs sm:text-sm text-ink-soft">
                  Este diario comparte pautas generales de cuidado estético y rutina diaria. Ante cualquier molestia física, consulta con tu veterinario.
                </p>
              </div>
              <Button to={article.cta.to} className="shrink-0">
                Ir ahora
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Card>
          </div>
        </div>

        {/* Artículos relacionados */}
        <section aria-labelledby="related-articles-heading" className="border-t border-border pt-10 space-y-6">
          <h2 id="related-articles-heading" className="font-display text-2xl font-semibold text-ink">
            Sigue leyendo en el diario
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Card key={item.id} interactive className="p-5">
                <Link to={`/diario/${item.slug}`} className="group space-y-2 block">
                  <p className="font-mono text-xs text-ink-soft">
                    {item.publishedAt} · {item.readMinutes} min
                  </p>
                  <h3 className="font-display text-lg font-semibold text-ink group-hover:text-primary">
                    {item.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    Leer nota
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
