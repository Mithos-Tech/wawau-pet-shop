import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getJournalArticles } from '@/src/services/contentService';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export function JournalSection() {
  const articles = getJournalArticles().slice(0, 3);

  return (
    <section aria-labelledby="journal-heading" className="bg-lila/30 py-16 md:py-20 lg:py-24 border-y border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="space-y-3">
            <SectionLabel index="10" label="Diario" />
            <h2
              id="journal-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Notas prácticas para el día a día.
            </h2>
          </div>
          <Link
            to="/diario"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Leer todo el diario</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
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
                    <div className="flex items-center gap-2 font-mono text-xs text-ink-soft">
                      <span>{article.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readMinutes} min de lectura</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-ink group-hover:text-primary transition-colors">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-soft leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    <span>Leer nota</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
