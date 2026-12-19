import { useState } from 'react';
import { Bookmark, BookmarkCheck, Search } from 'lucide-react';
import { HADITH_COLLECTIONS, HADITH_LIBRARY } from '../data/quranAndHadith';
import type { BookmarkRecord } from '../types/domain';

interface HadithViewProps {
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (item: Omit<BookmarkRecord, 'id' | 'createdAt'>) => void;
}

export function HadithView({ bookmarks, onToggleBookmark }: HadithViewProps) {
  const [collection, setCollection] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filtered = HADITH_LIBRARY.filter((h) => {
    if (collection !== 'all' && h.collection !== collection) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      h.chapter.toLowerCase().includes(q) ||
      h.englishMeaning.toLowerCase().includes(q) ||
      h.collection.toLowerCase().includes(q) ||
      h.topics.some((t) => t.includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-medium text-[#8F6D2D] mb-1">
          The Six Authentic Collections · Source, Number &amp; Grading Included
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
          Hadith Education Library
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-xl">
          <button
            type="button"
            onClick={() => setCollection('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              collection === 'all' ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
            }`}
          >
            All Books
          </button>
          {HADITH_COLLECTIONS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setCollection(col)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                collection === col ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
              }`}
            >
              {col.replace('Sahih ', '').replace('Sunan ', '').replace("Jami' ", '')}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-[#52615B] absolute left-3 top-1/2 -translate-y-1/2" />
          <label htmlFor="hadith-search" className="sr-only">
            Search Hadith library
          </label>
          <input
            id="hadith-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topic or lesson..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#0B3B2E]/20 rounded-xl text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filtered.map((h) => {
          const saved = bookmarks.some((b) => b.itemType === 'hadith' && b.itemId === h.id);
          return (
            <article key={h.id} className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8F6D2D]">
                  {h.collection} · Hadith #{h.number} · {h.grading} · {h.chapter}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark({
                      itemType: 'hadith',
                      itemId: h.id,
                      title: `${h.collection} #${h.number}`,
                      reference: h.chapter,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer shrink-0 ${
                    saved ? 'bg-[#0B3B2E] text-[#FAF8F3]' : 'border border-[#0B3B2E]/20 text-[#0B3B2E] hover:bg-[#E9F1ED]'
                  }`}
                >
                  {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  {saved ? 'Saved' : 'Bookmark'}
                </button>
              </div>

              <p className="font-arabic text-2xl text-[#0B3B2E] text-right leading-[2.1]">
                {h.arabicText}
              </p>

              <p className="text-sm sm:text-base text-[#17211D] leading-relaxed">
                {h.englishMeaning}
              </p>

              <div className="pt-4 border-t border-[#0B3B2E]/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#0B3B2E] mb-1.5">Practical lessons</h3>
                  <ul className="space-y-1 text-sm text-[#52615B]">
                    {h.practicalLessons.map((lesson, i) => (
                      <li key={i}>· {lesson}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-[#8F6D2D] self-end">
                  Dinka explanation: {h.dinkaReviewNote}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
