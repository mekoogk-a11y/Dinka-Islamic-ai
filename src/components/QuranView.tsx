import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search, Volume2, VolumeX } from 'lucide-react';
import { SURAHS_114 } from '../data/surahs114';
import { VERIFIED_VERSES } from '../data/quranAndHadith';
import { filterSurahs } from '../utils/rag';
import type { BookmarkRecord } from '../types/domain';

interface QuranViewProps {
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (item: Omit<BookmarkRecord, 'id' | 'createdAt'>) => void;
  onMarkStageDone: (stageId: string) => void;
}

const TOPICS = ['all', 'tawheed', 'prayer', 'mercy', 'patience', 'charity', 'family', 'manners', 'guidance', 'protection', 'gratitude'];

export function QuranView({ bookmarks, onToggleBookmark, onMarkStageDone }: QuranViewProps) {
  const [search, setSearch] = useState('');
  const [revelation, setRevelation] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [topic, setTopic] = useState('all');
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [audioPlaying, setAudioPlaying] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterSurahs(SURAHS_114, search, revelation, topic),
    [search, revelation, topic],
  );

  const activeSurah = SURAHS_114.find((s) => s.number === selectedSurah) ?? SURAHS_114[0];
  const versesForSurah = VERIFIED_VERSES.filter((v) => v.surahNumber === activeSurah.number);
  const isBookmarked = bookmarks.some(
    (b) => b.itemType === 'quran' && b.itemId === `surah-${activeSurah.number}`,
  );

  const audioUrl = `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${activeSurah.number}.mp3`;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            All 114 Surahs · Verified Arabic Text Separated from Commentary
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
            Quran Learning &amp; Tafsir
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onMarkStageDone('stage-6')}
          className="px-4 py-2 rounded-lg border border-[#0B3B2E]/20 bg-white text-xs font-medium text-[#0B3B2E] hover:bg-[#E9F1ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Mark Stage 6 complete
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#52615B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="surah-search" className="sr-only">
            Search 114 Surahs
          </label>
          <input
            id="surah-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Surah number, Arabic, English, or topic..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#0B3B2E]/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg">
            {(['all', 'Meccan', 'Medinan'] as const).map((rev) => (
              <button
                key={rev}
                type="button"
                onClick={() => setRevelation(rev)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  revelation === rev ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
                }`}
              >
                {rev === 'all' ? 'All' : rev}
              </button>
            ))}
          </div>

          <label htmlFor="topic-filter" className="sr-only">
            Filter by topic
          </label>
          <select
            id="topic-filter"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-white border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-xs font-medium text-[#17211D]"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                Topic: {t === 'all' ? 'All topics' : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: 114 Surah List + Verified Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-[#0B3B2E]/10 flex items-center justify-between text-xs text-[#52615B]">
            <span>Showing {filtered.length} of 114 Surahs</span>
            <span>Number · Name · Ayahs</span>
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-[#0B3B2E]/8">
            {filtered.map((s) => {
              const selected = s.number === activeSurah.number;
              const saved = bookmarks.some((b) => b.itemId === `surah-${s.number}`);
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => {
                    setSelectedSurah(s.number);
                    setAudioPlaying(null);
                    setAudioError(null);
                  }}
                  className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selected ? 'bg-[#E9F1ED]' : 'hover:bg-[#FAF8F3]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono-tabular text-xs font-medium text-[#8F6D2D] w-7 shrink-0">
                      {String(s.number).padStart(3, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B3B2E] truncate flex items-center gap-1.5">
                        {s.transliteration}
                        {saved && <BookmarkCheck className="w-3.5 h-3.5 text-[#8F6D2D] shrink-0" />}
                      </p>
                      <p className="text-xs text-[#52615B] truncate">
                        {s.englishName} · {s.revelationType} · {s.ayahCount} ayahs
                      </p>
                    </div>
                  </div>
                  <span className="font-arabic text-xl text-[#0B3B2E] shrink-0">{s.arabicName}</span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="p-6 text-sm text-[#52615B]">No Surahs match your search filters.</p>
            )}
          </div>
        </div>

        {/* Selected Surah Detail */}
        <section className="lg:col-span-7 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#0B3B2E]/10 pb-5">
            <div>
              <p className="text-xs text-[#8F6D2D] font-medium mb-1">
                Surah {activeSurah.number} · {activeSurah.revelationType} · {activeSurah.ayahCount} ayahs
              </p>
              <h2 className="font-display text-3xl text-[#0B3B2E] font-semibold">
                {activeSurah.transliteration} — {activeSurah.englishName}
              </h2>
              <p className="text-xs text-[#52615B] mt-2">
                Topics: {activeSurah.topics.join(' · ')}
              </p>
            </div>
            <div className="flex flex-col items-end gap-3 shrink-0">
              <span className="font-arabic text-3xl text-[#0B3B2E]">{activeSurah.arabicName}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAudioError(null);
                    setAudioPlaying((prev) => (prev === activeSurah.number ? null : activeSurah.number));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0B3B2E]/20 text-xs font-medium text-[#0B3B2E] hover:bg-[#FAF8F3] cursor-pointer"
                >
                  {audioPlaying === activeSurah.number ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {audioPlaying === activeSurah.number ? 'Hide audio' : 'Recitation'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark({
                      itemType: 'quran',
                      itemId: `surah-${activeSurah.number}`,
                      title: `Surah ${activeSurah.transliteration} (${activeSurah.arabicName})`,
                      reference: `Quran ${activeSurah.number} · ${activeSurah.ayahCount} ayahs`,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#0B3B2E] text-[#FAF8F3]'
                      : 'border border-[#0B3B2E]/20 text-[#0B3B2E] hover:bg-[#E9F1ED]'
                  }`}
                >
                  {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  {isBookmarked ? 'Saved' : 'Bookmark'}
                </button>
              </div>
            </div>
          </div>

          {audioPlaying === activeSurah.number && (
            <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-4">
              <p className="text-xs text-[#52615B] mb-2">
                Audio recitation — Mishary Alafasy (external stream via Islamic Network CDN)
              </p>
              <audio
                controls
                preload="none"
                src={audioUrl}
                onError={() =>
                  setAudioError('Audio stream could not load in this environment. You can still study the Arabic text and Tafsir below.')
                }
                className="w-full"
              />
              {audioError && <p className="text-xs text-amber-800 mt-2">{audioError}</p>}
            </div>
          )}

          {versesForSurah.length > 0 ? (
            <div className="space-y-6">
              {versesForSurah.map((v) => (
                <div
                  key={`${v.surahNumber}-${v.ayahNumber}`}
                  className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-5 space-y-3"
                >
                  <p className="text-xs font-mono-tabular text-[#8F6D2D]">
                    Quran {v.surahNumber}:{v.ayahNumber} · Verified Arabic Text
                  </p>
                  <p className="font-arabic text-2xl sm:text-3xl text-[#0B3B2E] text-right leading-[2.2]">
                    {v.arabicText}
                  </p>
                  <div className="pt-3 border-t border-[#0B3B2E]/10 space-y-2">
                    <p className="text-sm text-[#17211D] leading-relaxed">
                      <strong>English meaning:</strong> {v.englishMeaning}
                    </p>
                    <p className="text-sm text-[#52615B] leading-relaxed">
                      <strong>Tafsir summary:</strong> {v.tafsirSummary}
                    </p>
                    <p className="text-xs text-[#52615B]">
                      Reference: {v.tafsirReference} · Dinka status: {v.dinkaGuideNote}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-6 space-y-3">
              <h3 className="font-semibold text-[#0B3B2E] text-base">
                Verified index entry loaded — full Arabic verses pending database import
              </h3>
              <p className="text-sm text-[#52615B] leading-relaxed">
                To strictly uphold our commitment never to fabricate or alter Quranic text, this Surah’s full verse-by-verse Arabic text and reviewed Dinka meaning will be imported from an authenticated Quran corpus before publication. Currently available with full verified Arabic verses: Surahs 1 (Al-Fatihah), 2:255 (Ayat al-Kursi), 103 (Al-Asr), 108 (Al-Kawthar), 112 (Al-Ikhlas), 113 (Al-Falaq), and 114 (An-Nas).
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[1, 2, 103, 108, 112, 113, 114].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setSelectedSurah(num)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#0B3B2E]/20 text-xs font-medium text-[#0B3B2E] hover:bg-[#E9F1ED] cursor-pointer"
                  >
                    Open Surah {num}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
