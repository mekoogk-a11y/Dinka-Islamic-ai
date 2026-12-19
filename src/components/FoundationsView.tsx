import { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { FIVE_PILLARS, SIX_PILLARS_OF_IMAN, TAWHEED_TOPICS } from '../data/foundations';
import type { EducationalItem } from '../types/domain';

interface FoundationsViewProps {
  initialTab?: string;
  completedLessonIds: string[];
  onToggleLesson: (id: string, stageId?: string) => void;
}

type FoundationsTab = 'pillars' | 'iman' | 'tawheed';

export function FoundationsView({
  initialTab,
  completedLessonIds,
  onToggleLesson,
}: FoundationsViewProps) {
  const [tab, setTab] = useState<FoundationsTab>(
    initialTab === 'iman' || initialTab === 'tawheed' ? initialTab : 'pillars',
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const items: EducationalItem[] =
    tab === 'pillars' ? FIVE_PILLARS : tab === 'iman' ? SIX_PILLARS_OF_IMAN : TAWHEED_TOPICS;
  const stageId = tab === 'pillars' ? 'stage-3' : tab === 'iman' ? 'stage-4' : 'stage-2';

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#0B3B2E]/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            Foundational Sunni Scholarship · Verified Arabic Terminology
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
            {tab === 'pillars'
              ? 'The Five Pillars of Islam'
              : tab === 'iman'
                ? 'The Six Pillars of Iman'
                : 'Tawheed and Islamic Aqeedah'}
          </h1>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg" role="tablist" aria-label="Foundation sections">
          {([
            { id: 'pillars', label: 'Five Pillars' },
            { id: 'iman', label: 'Six Pillars of Iman' },
            { id: 'tawheed', label: 'Tawheed' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B] hover:text-[#0B3B2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {items.map((item) => {
          const isCompleted = completedLessonIds.includes(item.id);
          const chosen = selectedAnswers[item.id];
          const answered = chosen !== undefined;
          const isCorrect = chosen === item.miniQuestion.correctIndex;

          return (
            <article
              key={item.id}
              className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs text-[#52615B] mb-1">
                    {String(item.number).padStart(2, '0')} · {item.transliteration} · {item.evidenceRef}
                  </p>
                  <h2 className="font-display text-2xl text-[#0B3B2E] font-semibold">
                    {item.title}
                  </h2>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-arabic text-2xl text-[#8F6D2D]">{item.arabicTerm}</span>
                  <button
                    type="button"
                    onClick={() => onToggleLesson(item.id, stageId)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompleted
                        ? 'bg-[#0B3B2E] text-[#FAF8F3]'
                        : 'border border-[#0B3B2E]/20 text-[#0B3B2E] hover:bg-[#E9F1ED]'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    {isCompleted ? 'Completed' : 'Mark complete'}
                  </button>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#17211D] leading-relaxed mb-5 max-w-3xl">
                {item.summary}
              </p>

              {item.evidenceArabic && (
                <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-4 mb-5">
                  <p className="font-arabic text-xl sm:text-2xl text-[#0B3B2E] text-right leading-loose">
                    {item.evidenceArabic}
                  </p>
                  <p className="text-xs text-[#52615B] mt-1">
                    Verified Arabic source · {item.evidenceRef}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-sm font-semibold text-[#0B3B2E] mb-2">Step-by-step practice</h3>
                  <ul className="space-y-2 text-sm text-[#52615B]">
                    {item.practicalSteps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {i + 1}. {step}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0B3B2E] mb-2">Practical examples</h3>
                  <ul className="space-y-2 text-sm text-[#52615B]">
                    {item.examples.map((ex, i) => (
                      <li key={i} className="leading-relaxed">
                        · {ex}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#8F6D2D] mt-4 pt-3 border-t border-[#0B3B2E]/10">
                    Dinka language status: {item.dinkaReviewNote}
                  </p>
                </div>
              </div>

              {/* Short Assessment */}
              <div className="pt-5 border-t border-[#0B3B2E]/10">
                <p className="text-xs font-semibold text-[#0B3B2E] mb-2">
                  Quick check: {item.miniQuestion.prompt}
                </p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {item.miniQuestion.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [item.id]: idx }))}
                      className={`px-3.5 py-2 rounded-lg text-xs text-left border transition-colors cursor-pointer ${
                        chosen === idx
                          ? idx === item.miniQuestion.correctIndex
                            ? 'bg-[#E9F1ED] border-[#0B3B2E] text-[#0B3B2E] font-medium'
                            : 'bg-amber-50 border-amber-400 text-amber-900 font-medium'
                          : 'bg-white border-[#0B3B2E]/15 text-[#17211D] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {answered && (
                  <p className={`text-xs mt-2 ${isCorrect ? 'text-[#0B3B2E]' : 'text-amber-900'}`}>
                    {isCorrect ? 'Correct: ' : 'Try again — note: '}
                    {item.miniQuestion.explanation}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
