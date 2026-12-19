import { useState } from 'react';
import { Award, RotateCcw } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/arabicAndQuiz';
import { calculateQuizStats } from '../utils/rag';

interface QuizViewProps {
  quizBestScore: number;
  quizAttemptsCount: number;
  onCompleteQuiz: (level: 'beginner' | 'intermediate' | 'advanced' | 'daily', score: number, total: number) => void;
}

type QuizLevel = 'all' | 'beginner' | 'intermediate' | 'advanced' | 'daily';

export function QuizView({ quizBestScore, quizAttemptsCount, onCompleteQuiz }: QuizViewProps) {
  const [level, setLevel] = useState<QuizLevel>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = level === 'all' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.level === level);
  const stats = calculateQuizStats(answers, questions);

  function handleSelect(qid: string, idx: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qid]: idx }));
  }

  function handleSubmit() {
    setSubmitted(true);
    const submitLevel = level === 'all' ? 'beginner' : level;
    onCompleteQuiz(submitLevel, stats.score, stats.total);
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            Best score: {quizBestScore}% · Attempts: {quizAttemptsCount}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
            Islamic Knowledge Quiz
          </h1>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg">
          {([
            { id: 'all', label: 'All' },
            { id: 'beginner', label: 'Beginner' },
            { id: 'intermediate', label: 'Intermediate' },
            { id: 'advanced', label: 'Advanced' },
            { id: 'daily', label: 'Daily' },
          ] as const).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => {
                setLevel(lv.id);
                setAnswers({});
                setSubmitted(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                level === lv.id ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
              }`}
            >
              {lv.label}
            </button>
          ))}
        </div>
      </div>

      {submitted && (
        <div className="bg-[#0B3B2E] text-[#FAF8F3] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Award className="w-8 h-8 text-[#E5C98E] shrink-0" />
            <div>
              <h2 className="font-display text-2xl font-semibold">
                You scored {stats.score} out of {stats.total} ({stats.percentage}%)
              </h2>
              <p className="text-sm text-[#FAF8F3]/80">
                Review the references below and retake anytime to strengthen your memory.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAF8F3] text-[#0B3B2E] text-sm font-medium hover:bg-[#F5ECD8] cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Retake quiz
          </button>
        </div>
      )}

      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correctIndex;
          return (
            <article key={q.id} className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#8F6D2D] font-medium mb-1">
                    Question {qIdx + 1} · {q.level} · {q.topic}
                  </p>
                  <h3 className="text-base sm:text-lg font-semibold text-[#0B3B2E]">{q.prompt}</h3>
                </div>
                {q.arabicTerm && (
                  <span className="font-arabic text-xl text-[#8F6D2D] shrink-0">{q.arabicTerm}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, idx) => {
                  const selected = chosen === idx;
                  const showCorrect = submitted && idx === q.correctIndex;
                  const showWrong = submitted && selected && idx !== q.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelect(q.id, idx)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer ${
                        showCorrect
                          ? 'bg-[#E9F1ED] border-[#0B3B2E] text-[#0B3B2E] font-medium'
                          : showWrong
                            ? 'bg-amber-50 border-amber-400 text-amber-900 font-medium'
                            : selected
                              ? 'bg-[#0B3B2E] border-[#0B3B2E] text-[#FAF8F3]'
                              : 'bg-[#FAF8F3] border-[#0B3B2E]/12 text-[#17211D] hover:bg-[#E9F1ED]/60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="pt-3 border-t border-[#0B3B2E]/10 text-xs leading-relaxed">
                  <p className={isCorrect ? 'text-[#0B3B2E] font-medium' : 'text-amber-900 font-medium'}>
                    {isCorrect ? 'Correct answer — ' : 'Explanation — '}
                    {q.explanation}
                  </p>
                  <p className="text-[#52615B] mt-1">
                    Source: {q.reference} · {q.dinkaReviewNote}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[#52615B]">
            Answered {Object.keys(answers).filter((id) => questions.some((q) => q.id === id)).length} of {questions.length} questions
          </p>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-3 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] cursor-pointer"
          >
            Check answers &amp; save score
          </button>
        </div>
      )}
    </div>
  );
}
