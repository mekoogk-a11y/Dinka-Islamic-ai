import { CheckCircle2, Circle } from 'lucide-react';
import { SEERAH_CHAPTERS } from '../data/seerahAndDaily';

interface SeerahViewProps {
  completedLessonIds: string[];
  onToggleLesson: (id: string, stageId?: string) => void;
}

export function SeerahView({ completedLessonIds, onToggleLesson }: SeerahViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-medium text-[#8F6D2D] mb-1">
          Chronological Journey · Reliable Historical References
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
          Seerah — Life of Prophet Muhammad ﷺ
        </h1>
      </div>

      <div className="space-y-5">
        {SEERAH_CHAPTERS.map((ch) => {
          const done = completedLessonIds.includes(ch.id);
          return (
            <article key={ch.id} className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-mono-tabular text-[#8F6D2D] mb-1">
                    Chapter {String(ch.number).padStart(2, '0')} · {ch.period}
                  </p>
                  <h2 className="font-display text-2xl text-[#0B3B2E] font-semibold">
                    {ch.title}
                  </h2>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-arabic text-xl text-[#0B3B2E]">{ch.arabicTitle}</span>
                  <button
                    type="button"
                    onClick={() => onToggleLesson(ch.id, 'stage-7')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      done ? 'bg-[#0B3B2E] text-[#FAF8F3]' : 'border border-[#0B3B2E]/20 text-[#0B3B2E] hover:bg-[#E9F1ED]'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    {done ? 'Read' : 'Mark read'}
                  </button>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#17211D] leading-relaxed mb-5 max-w-3xl">
                {ch.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#0B3B2E]/10">
                <div>
                  <h3 className="text-xs font-semibold text-[#0B3B2E] mb-2">Key historical events</h3>
                  <ul className="space-y-1.5 text-sm text-[#52615B]">
                    {ch.keyEvents.map((ev, i) => (
                      <li key={i}>· {ev}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#0B3B2E] mb-2">Lessons for today</h3>
                  <ul className="space-y-1.5 text-sm text-[#52615B] mb-3">
                    {ch.lessons.map((ls, i) => (
                      <li key={i}>· {ls}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#52615B]">
                    Source: {ch.reference} · Dinka review: {ch.dinkaReviewNote}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
