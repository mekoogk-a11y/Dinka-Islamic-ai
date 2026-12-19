import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOverallProgress,
  calculateQuizStats,
  filterSurahs,
  formatWhatsAppUrl,
  retrieveKnowledgeDocs,
  tokenizeQuery,
} from './rag';
import { APPROVED_KNOWLEDGE_BASE } from '../data/knowledgeBase';
import { SURAHS_114 } from '../data/surahs114';

test('tokenizeQuery removes stop words and short tokens', () => {
  const tokens = tokenizeQuery('How do I perform Wudu before Salah?');
  assert.ok(tokens.includes('perform'));
  assert.ok(tokens.includes('wudu'));
  assert.ok(tokens.includes('salah'));
  assert.ok(!tokens.includes('how'));
  assert.ok(!tokens.includes('do'));
});

test('retrieveKnowledgeDocs retrieves Wudu lesson first for Wudu query', () => {
  const docs = retrieveKnowledgeDocs('How to perform wudu ablution?', APPROVED_KNOWLEDGE_BASE, 3);
  assert.ok(docs.length >= 1);
  assert.equal(docs[0].id, 'daily-wudu');
});

test('retrieveKnowledgeDocs retrieves Tawheed Al-Uluhiyyah for worship-only question', () => {
  const docs = retrieveKnowledgeDocs('tawheed uluhiyyah worship allah alone', APPROVED_KNOWLEDGE_BASE, 3);
  assert.ok(docs.some((d) => d.id === 'tawheed-uluhiyyah'));
});

test('SURAHS_114 contains all 114 numbered chapters accurately', () => {
  assert.equal(SURAHS_114.length, 114);
  assert.equal(SURAHS_114[0].number, 1);
  assert.equal(SURAHS_114[0].transliteration, 'Al-Fatihah');
  assert.equal(SURAHS_114[113].number, 114);
  assert.equal(SURAHS_114[113].transliteration, 'An-Nas');
});

test('filterSurahs filters by search, revelation type, and topic', () => {
  const found = filterSurahs(SURAHS_114, 'ikhlas', 'Meccan', 'tawheed');
  assert.equal(found.length, 1);
  assert.equal(found[0].number, 112);
});

test('calculateQuizStats returns exact score and rounded percentage', () => {
  const result = calculateQuizStats(
    { a: 1, b: 0, c: 2 },
    [
      { id: 'a', correctIndex: 1 },
      { id: 'b', correctIndex: 2 },
      { id: 'c', correctIndex: 2 },
    ],
  );
  assert.equal(result.score, 2);
  assert.equal(result.total, 3);
  assert.equal(result.percentage, 67);
});

test('calculateOverallProgress clamps over-counts safely', () => {
  const pct = calculateOverallProgress({
    completedLessons: 5,
    totalLessons: 10,
    completedStages: 3,
    totalStages: 9,
    completedArabic: 100,
    totalArabic: 28,
  });
  assert.equal(pct, Math.round((5 + 3 + 28) / (10 + 9 + 28) * 100));
});

test('formatWhatsAppUrl normalizes leading 00 cleanly', () => {
  assert.equal(formatWhatsAppUrl('00249919980435'), 'https://wa.me/249919980435');
  assert.ok(formatWhatsAppUrl('00249919980435', 'Hello').includes('text=Hello'));
});
