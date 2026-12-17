import { FAQS, JOURNAL_ARTICLES, REVIEWS } from '@/src/data/editorial';
import { getAppMode } from '@/src/lib/mode';
import type { FaqItem, JournalArticle, Review } from '@/src/types/domain';

export function getReviews(): Review[] {
  const mode = getAppMode();
  if (mode === 'system') {
    return REVIEWS;
  }
  return REVIEWS;
}

export function getJournalArticles(): JournalArticle[] {
  const mode = getAppMode();
  if (mode === 'system') {
    return JOURNAL_ARTICLES;
  }
  return JOURNAL_ARTICLES;
}

export function getJournalArticleBySlug(slug: string): JournalArticle | undefined {
  return getJournalArticles().find((article) => article.slug === slug);
}

export function getFaqs(): FaqItem[] {
  const mode = getAppMode();
  if (mode === 'system') {
    return FAQS;
  }
  return FAQS;
}
