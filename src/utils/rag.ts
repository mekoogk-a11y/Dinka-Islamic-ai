import type { KnowledgeDoc } from '../types/domain';

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'to', 'of', 'a', 'an', 'and', 'or', 'for', 'on', 'with',
  'how', 'do', 'i', 'what', 'why', 'where', 'when', 'who', 'can', 'about',
  'me', 'my', 'please', 'tell', 'explain', 'are', 'it', 'that', 'this', 'be',
  'from', 'at', 'by', 'as', 'into', 'like', 'does', 'should', 'would',
]);

export function tokenizeQuery(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export interface ScoredDoc {
  doc: KnowledgeDoc;
  score: number;
}

export function retrieveKnowledgeDocs(
  query: string,
  docs: KnowledgeDoc[],
  topK = 4,
): KnowledgeDoc[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return docs.slice(0, topK);
  }

  const scored: ScoredDoc[] = docs.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const refLower = doc.reference.toLowerCase();
    const keywordsLower = doc.keywords.map((k) => k.toLowerCase());

    let score = 0;
    for (const token of tokens) {
      if (keywordsLower.some((kw) => kw === token)) score += 6;
      else if (keywordsLower.some((kw) => kw.includes(token))) score += 3;
      if (titleLower.includes(token)) score += 5;
      if (refLower.includes(token)) score += 3;
      if (contentLower.includes(token)) score += 1.5;
    }

    // Small boost for exact phrase match
    const qLower = query.toLowerCase().trim();
    if (qLower.length >= 4 && (titleLower.includes(qLower) || contentLower.includes(qLower))) {
      score += 4;
    }

    return { doc, score };
  });

  const relevant = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((item) => item.doc);

  return relevant;
}

export function calculateQuizStats(
  answers: Record<string, number>,
  questions: Array<{ id: string; correctIndex: number }>,
): { score: number; total: number; percentage: number } {
  const total = questions.length;
  if (total === 0) {
    return { score: 0, total: 0, percentage: 0 };
  }
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  return {
    score,
    total,
    percentage: Math.round((score / total) * 100),
  };
}

export function calculateOverallProgress(params: {
  completedLessons: number;
  totalLessons: number;
  completedStages: number;
  totalStages: number;
  completedArabic: number;
  totalArabic: number;
}): number {
  const total = params.totalLessons + params.totalStages + params.totalArabic;
  if (total === 0) return 0;
  const done =
    Math.min(params.completedLessons, params.totalLessons) +
    Math.min(params.completedStages, params.totalStages) +
    Math.min(params.completedArabic, params.totalArabic);
  return Math.round((done / total) * 100);
}

export function formatWhatsAppUrl(rawPhone: string, message?: string): string {
  const digits = rawPhone.replace(/\D/g, '').replace(/^00/, '');
  const base = `https://wa.me/${digits}`;
  if (message && message.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }
  return base;
}

export function filterSurahs<
  T extends {
    number: number;
    arabicName: string;
    transliteration: string;
    englishName: string;
    revelationType: 'Meccan' | 'Medinan';
    topics: string[];
  },
>(
  surahs: T[],
  search: string,
  revelation: 'all' | 'Meccan' | 'Medinan',
  topic: string,
): T[] {
  const q = search.trim().toLowerCase();
  return surahs.filter((s) => {
    if (revelation !== 'all' && s.revelationType !== revelation) return false;
    if (topic !== 'all' && !s.topics.includes(topic)) return false;
    if (!q) return true;
    return (
      String(s.number) === q ||
      s.transliteration.toLowerCase().includes(q) ||
      s.englishName.toLowerCase().includes(q) ||
      s.arabicName.includes(search.trim()) ||
      s.topics.some((t) => t.toLowerCase().includes(q))
    );
  });
}
