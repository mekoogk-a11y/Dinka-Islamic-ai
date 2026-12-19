import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { DAILY_LIFE_LESSONS } from '../data/seerahAndDaily';

interface DailyLifeViewProps {
  completedLessonIds: string[];
  onToggleLesson: (id: string, stageId?: string) => void;
}

export function DailyLifeView({ completedLessonIds, onToggleLesson }: DailyLifeViewProps) {
  const [activeId, setActiveId] = useState(DAILY_LIFE_LESSONS[0].id);
  const [wuduStep, setWuduStep] = useState(0);

  const activeLesson =
    DAILY_LIFE_LESSONS.find((l) => l.id === activeId) ?? DAILY_LIFE_LESSONS[0];
  const isDone = completedLessonIds.includes(activeLesson.id);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-medium text-[#8F6D2D] mb-1">
          Practical Worship, Manners, Family &amp; Ethics
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
          Islamic Daily Life
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav className="lg:col-span-4 space-y-2" aria-label="Daily life lessons">
          {DAILY_LIFE_LESSONS.map((lesson) => {
            const selected = lesson.id === activeLesson.id;
            const completed = completedLessonIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  setActiveId(lesson.id);
                  setWuduStep(0);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#0B3B2E] text-[#FAF8F3] border-[#0B3B2E]'
                    : 'bg-white text-[#17211D] border-[#0B3B2E]/10 hover:bg-[#FAF8F3]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[11px] font-medium ${selected ? 'text-[#E5C98E]' : 'text-[#8F6D2D]'}`}>
                    {lesson.category}
                  </span>
                  {completed && <CheckCircle2 className={`w-4 h-4 ${selected ? 'text-[#E5C98E]' : 'text-[#0B3B2E]'}`} />}
                </div>
                <p className="font-semibold text-sm">{lesson.title}</p>
              </button>
            );
          })}
        </nav>

        <section className="lg:col-span-8 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#0B3B2E]/10 pb-5">
            <div>
              <p className="text-xs text-[#8F6D2D] font-medium mb-1">
                {activeLesson.category} · {activeLesson.reference}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-semibold">
                {activeLesson.title}
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-arabic text-xl text-[#0B3B2E]">{activeLesson.arabicTitle}</span>
              <button
                type="button"
                onClick={() => onToggleLesson(activeLesson.id, 'stage-5')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  isDone ? 'bg-[#0B3B2E] text-[#FAF8F3]' : 'border border-[#0B3B2E]/20 text-[#0B3B2E] hover:bg-[#E9F1ED]'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                {isDone ? 'Completed' : 'Mark complete'}
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#17211D] leading-relaxed">
            {activeLesson.summary}
          </p>

          {/* Interactive step focus for Wudu */}
          {activeLesson.slug === 'wudu' && (
            <div className="bg-[#FAF8F3] border border-[#0B3B2E]/15 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-tabular text-[#8F6D2D] font-medium">
                  Guided step {wuduStep + 1} of {activeLesson.steps.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={wuduStep === 0}
                    onClick={() => setWuduStep((s) => Math.max(0, s - 1))}
                    aria-label="Previous step"
                    className="p-1.5 rounded-lg border border-[#0B3B2E]/20 bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={wuduStep === activeLesson.steps.length - 1}
                    onClick={() => setWuduStep((s) => Math.min(activeLesson.steps.length - 1, s + 1))}
                    aria-label="Next step"
                    className="p-1.5 rounded-lg border border-[#0B3B2E]/20 bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-display text-xl text-[#0B3B2E] font-semibold">
                {activeLesson.steps[wuduStep].label}
              </h3>
              {activeLesson.steps[wuduStep].arabic && (
                <p className="font-arabic text-2xl text-[#0B3B2E] text-right">
                  {activeLesson.steps[wuduStep].arabic}
                </p>
              )}
              <p className="text-sm text-[#17211D] leading-relaxed">
                {activeLesson.steps[wuduStep].detail}
              </p>
            </div>
          )}

          <div className="space-y-4">
            {activeLesson.steps.map((st, idx) => (
              <div
                key={idx}
                className="pb-4 border-b border-[#0B3B2E]/10 last:border-b-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[#0B3B2E] mb-1">{st.label}</h3>
                  <p className="text-sm text-[#52615B] leading-relaxed">{st.detail}</p>
                </div>
                {st.arabic && (
                  <p className="font-arabic text-xl text-[#0B3B2E] shrink-0 text-right">{st.arabic}</p>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-[#8F6D2D] pt-3 border-t border-[#0B3B2E]/10">
            Dinka language status: {activeLesson.dinkaReviewNote}
          </p>
        </section>
      </div>
    </div>
  );
}
