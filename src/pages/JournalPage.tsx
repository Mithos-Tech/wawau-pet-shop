import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getJournalArticles } from '@/src/services/contentService';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { InteractivePill, Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export default function JournalPage() {
  const articles = getJournalArticles();
  const [activeTag, setActiveTag] = useState<string>('Todos');

  const tags = useMemo(() => {
    const set = new Set<string>();
    for (const art of articles) {
      for (const tag of art.tags) {
        set.add(tag);
      }
    }
    return ['Todos', ...Array.from(set)];
  }, [articles]);

  const filtered = useMemo(() => {
    if (activeTag === 'Todos') return articles;
    return articles.filter((art) => art.tags.includes(activeTag));
  }, [articles, activeTag]);

  return (
    <section className="bg-base py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <SectionLabel index="07" label="Diario de Luvox Pet" />
          <h1
            className="font-display font-semibold text-ink"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Guías prácticas de cuidado y rutina diaria.
          </h1>
          <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
            Lecturas breves sobre cepillado en casa, preparación antes de un baño tranquilo y bienestar diario para perros y gatos.
          </p>
        </div>

        {/* Filtro por etiqueta */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar artículos por etiqueta">
          {tags.map((tag) => (
            <InteractivePill
              key={tag}
              active={activeTag === tag}
              onClick={() => setActiveTag(tag)}
              className="min-h-[40px] px-4"
            >
              {tag}
            </InteractivePill>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <Card key={article.id} interactive className="p-0 overflow-hidden flex flex-col">
              <Link to={`/diario/${article.slug}`} className="group flex h-full flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-border">
                  <ImageWithFallback
                    src={article.image}
                    alt={article.title}
                    fallbackLabel={article.category}
                    pastel={article.pastel}
                    variant="blog"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-soft">
                      <span>{article.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readMinutes} min de lectura</span>
                    </div>
                    <h2 className="mt-3 font-display text-xl font-semibold text-ink group-hover:text-primary transition-colors">
                      {article.title}
                    </h2>
                    <p className="mt-2 text-sm text-ink-soft leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/70 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {article.tags.map((t) => (
                        <Pill key={t} variant="neutral">
                          {t}
                        </Pill>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-primary shrink-0">
                      <span>Leer</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
