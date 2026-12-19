import type { KnowledgeDoc } from '../types/domain';
import { FIVE_PILLARS, SIX_PILLARS_OF_IMAN, TAWHEED_TOPICS } from './foundations';
import { HADITH_LIBRARY, VERIFIED_VERSES } from './quranAndHadith';
import { DAILY_LIFE_LESSONS, SEERAH_CHAPTERS } from './seerahAndDaily';
import { ARABIC_VOCAB } from './arabicAndQuiz';

export function buildKnowledgeBase(): KnowledgeDoc[] {
  const docs: KnowledgeDoc[] = [];

  for (const item of FIVE_PILLARS) {
    docs.push({
      id: item.id,
      sourceType: 'pillar',
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Steps: ${item.practicalSteps.join(' ')} Examples: ${item.examples.join(' ')}`,
      keywords: [item.title.toLowerCase(), item.transliteration.toLowerCase(), 'pillar', 'islam', 'five pillars', ...item.id.split('-')],
      dinkaReviewStatus: item.dinkaReviewStatus,
    });
  }

  for (const item of SIX_PILLARS_OF_IMAN) {
    docs.push({
      id: item.id,
      sourceType: 'iman',
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Steps: ${item.practicalSteps.join(' ')}`,
      keywords: [item.title.toLowerCase(), item.transliteration.toLowerCase(), 'iman', 'belief', 'faith', 'six pillars', ...item.id.split('-')],
      dinkaReviewStatus: item.dinkaReviewStatus,
    });
  }

  for (const item of TAWHEED_TOPICS) {
    docs.push({
      id: item.id,
      sourceType: 'tawheed',
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Practice: ${item.practicalSteps.join(' ')}`,
      keywords: ['tawheed', 'aqeedah', 'shirk', 'monotheism', 'allah', 'worship', item.transliteration.toLowerCase(), ...item.id.split('-')],
      dinkaReviewStatus: item.dinkaReviewStatus,
    });
  }

  for (const v of VERIFIED_VERSES) {
    docs.push({
      id: `quran-${v.surahNumber}-${v.ayahNumber}`,
      sourceType: 'quran',
      title: `Quran ${v.surahNumber}:${v.ayahNumber}`,
      reference: v.tafsirReference,
      arabicText: v.arabicText,
      content: `English meaning: ${v.englishMeaning} Tafsir summary: ${v.tafsirSummary}`,
      keywords: ['quran', 'surah', 'ayah', 'tafsir', `${v.surahNumber}:${v.ayahNumber}`, String(v.surahNumber), v.englishMeaning.toLowerCase().slice(0, 60)],
      dinkaReviewStatus: v.dinkaReviewStatus,
    });
  }

  for (const h of HADITH_LIBRARY) {
    docs.push({
      id: h.id,
      sourceType: 'hadith',
      title: `${h.collection} #${h.number} — ${h.chapter}`,
      reference: `${h.collection} ${h.number} (${h.grading})`,
      arabicText: h.arabicText,
      content: `${h.englishMeaning} Lessons: ${h.practicalLessons.join(' ')}`,
      keywords: ['hadith', 'sunnah', h.collection.toLowerCase(), h.chapter.toLowerCase(), ...h.topics],
      dinkaReviewStatus: h.dinkaReviewStatus,
    });
  }

  for (const ch of SEERAH_CHAPTERS) {
    docs.push({
      id: ch.id,
      sourceType: 'seerah',
      title: `Seerah Chapter ${ch.number}: ${ch.title}`,
      reference: ch.reference,
      content: `${ch.summary} Events: ${ch.keyEvents.join(' ')} Lessons: ${ch.lessons.join(' ')}`,
      keywords: ['seerah', 'prophet', 'muhammad', 'makkah', 'madinah', 'hijrah', 'life', ch.title.toLowerCase()],
      dinkaReviewStatus: ch.dinkaReviewStatus,
    });
  }

  for (const d of DAILY_LIFE_LESSONS) {
    docs.push({
      id: d.id,
      sourceType: 'daily',
      title: d.title,
      reference: d.reference,
      content: `${d.summary} Steps: ${d.steps.map((s) => `${s.label}: ${s.detail}`).join(' ')}`,
      keywords: ['daily', 'life', 'worship', d.slug, d.category, d.title.toLowerCase(), ...d.slug.split('-')],
      dinkaReviewStatus: d.dinkaReviewStatus,
    });
  }

  for (const v of ARABIC_VOCAB) {
    docs.push({
      id: v.id,
      sourceType: 'arabic',
      title: `Arabic Term: ${v.transliteration} (${v.arabic})`,
      reference: 'Arabic Through Dinka Curriculum',
      arabicText: v.arabic,
      content: `${v.transliteration} means: ${v.english}. Category: ${v.category}.`,
      keywords: ['arabic', 'word', 'meaning', 'language', v.transliteration.toLowerCase(), v.category],
      dinkaReviewStatus: v.dinkaReviewStatus,
    });
  }

  return docs;
}

export const APPROVED_KNOWLEDGE_BASE = buildKnowledgeBase();
