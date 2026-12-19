import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ARABIC_ALPHABET, ARABIC_VOCAB } from '../data/arabicAndQuiz';

interface ArabicViewProps {
  completedArabicIds: string[];
  onToggleArabic: (id: string) => void;
}

type ArabicTab = 'alphabet' | 'vocab' | 'grammar';

export function ArabicView({ completedArabicIds, onToggleArabic }: ArabicViewProps) {
  const [tab, setTab] = useState<ArabicTab>('alphabet');
  const [activeLetterId, setActiveLetterId] = useState<string>(ARABIC_ALPHABET[0].id);
  const [practiceInput, setPracticeInput] = useState('');
  const [quizTarget, setQuizTarget] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const activeLetter =
    ARABIC_ALPHABET.find((l) => l.id === activeLetterId) ?? ARABIC_ALPHABET[0];

  const quizItem = ARABIC_ALPHABET[quizTarget % ARABIC_ALPHABET.length];
  const quizChoices = [
    quizItem,
    ARABIC_ALPHABET[(quizTarget + 5) % ARABIC_ALPHABET.length],
    ARABIC_ALPHABET[(quizTarget + 11) % ARABIC_ALPHABET.length],
  ].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#0B3B2E]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            28 Arabic Letters · Forms, Sounds, Vocabulary &amp; Grammar · {completedArabicIds.length}/28 learned
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
            Learn Arabic Through Dinka
          </h1>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg">
          {([
            { id: 'alphabet', label: 'Alphabet' },
            { id: 'vocab', label: 'Vocabulary' },
            { id: 'grammar', label: 'Grammar & Quiz' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
                tab === t.id ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'alphabet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-4 sm:grid-cols-7 gap-2.5">
            {ARABIC_ALPHABET.map((l) => {
              const selected = l.id === activeLetter.id;
              const learned = completedArabicIds.includes(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveLetterId(l.id)}
                  className={`p-3 rounded-xl border text-center transition-colors cursor-pointer relative ${
                    selected
                      ? 'bg-[#0B3B2E] text-[#FAF8F3] border-[#0B3B2E]'
                      : learned
                        ? 'bg-[#E9F1ED] text-[#0B3B2E] border-[#0B3B2E]/30'
                        : 'bg-white text-[#0B3B2E] border-[#0B3B2E]/12 hover:bg-[#FAF8F3]'
                  }`}
                >
                  <span className="font-arabic text-2xl block leading-tight">{l.letter}</span>
                  <span className={`text-[10px] block mt-1 ${selected ? 'text-[#E5C98E]' : 'text-[#52615B]'}`}>
                    {l.name}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8F6D2D] font-medium mb-1">
                  Selected letter · Transliteration: {activeLetter.transliteration}
                </p>
                <h2 className="font-display text-3xl text-[#0B3B2E] font-semibold">
                  {activeLetter.name}
                </h2>
              </div>
              <span className="font-arabic text-6xl text-[#0B3B2E] leading-none">
                {activeLetter.letter}
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-[#17211D]">
                <strong>Sound guide:</strong> {activeLetter.soundGuide}
              </p>
              <p className="text-[#52615B]">
                <strong>Dinka pronunciation note (draft):</strong> {activeLetter.dinkaHint}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#0B3B2E]/10 text-center">
              {(
                [
                  ['Isolated', activeLetter.forms.isolated],
                  ['Initial', activeLetter.forms.initial],
                  ['Medial', activeLetter.forms.medial],
                  ['Final', activeLetter.forms.final],
                ] as const
              ).map(([label, glyph]) => (
                <div key={label} className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-lg p-2">
                  <span className="font-arabic text-2xl text-[#0B3B2E] block">{glyph}</span>
                  <span className="text-[10px] text-[#52615B]">{label}</span>
                </div>
              ))}
            </div>

            <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#52615B]">Example word</p>
                <p className="text-sm font-medium text-[#0B3B2E]">{activeLetter.exampleMeaning}</p>
              </div>
              <span className="font-arabic text-3xl text-[#0B3B2E]">{activeLetter.exampleArabic}</span>
            </div>

            <div>
              <label htmlFor="writing-practice" className="block text-xs font-medium text-[#52615B] mb-1.5">
                Writing / typing practice
              </label>
              <input
                id="writing-practice"
                dir="rtl"
                type="text"
                value={practiceInput}
                onChange={(e) => setPracticeInput(e.target.value)}
                placeholder={`Try typing ${activeLetter.letter} or ${activeLetter.exampleArabic}`}
                className="w-full px-4 py-2.5 bg-[#FAF8F3] border border-[#0B3B2E]/20 rounded-xl font-arabic text-2xl text-[#0B3B2E]"
              />
            </div>

            <button
              type="button"
              onClick={() => onToggleArabic(activeLetter.id)}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                completedArabicIds.includes(activeLetter.id)
                  ? 'bg-[#0B3B2E] text-[#FAF8F3]'
                  : 'border border-[#0B3B2E]/25 text-[#0B3B2E] hover:bg-[#E9F1ED]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {completedArabicIds.includes(activeLetter.id) ? 'Letter learned' : 'Mark letter as learned'}
            </button>
          </section>
        </div>
      )}

      {tab === 'vocab' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ARABIC_VOCAB.map((v) => (
            <div key={v.id} className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <p className="text-[11px] text-[#8F6D2D] font-medium mb-2">{v.category}</p>
                <p className="font-arabic text-3xl text-[#0B3B2E] text-right mb-2">{v.arabic}</p>
                <h3 className="text-base font-semibold text-[#0B3B2E] mb-1">{v.transliteration}</h3>
                <p className="text-sm text-[#52615B] leading-relaxed">{v.english}</p>
              </div>
              <p className="text-[11px] text-[#8F6D2D] mt-4 pt-3 border-t border-[#0B3B2E]/10">
                {v.dinkaNote}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'grammar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-[#0B3B2E] font-semibold">
              Beginner Arabic Grammar Basics
            </h2>
            <div className="space-y-4 text-sm text-[#52615B] leading-relaxed">
              <div className="pb-4 border-b border-[#0B3B2E]/10">
                <h3 className="font-semibold text-[#0B3B2E] mb-1">1. Reading Right to Left</h3>
                <p>Arabic script flows from right to left. Most letters connect smoothly to their neighbors; six letters (ا د ذ ر ز و) connect only on the right side.</p>
              </div>
              <div className="pb-4 border-b border-[#0B3B2E]/10">
                <h3 className="font-semibold text-[#0B3B2E] mb-1">2. Short Vowels (Harakat)</h3>
                <p>Fathah (ـَ) gives an "a" sound, Kasrah (ـِ) gives an "i" sound, and Dammah (ـُ) gives an "u" sound. Sukun (ـْ) marks a silent consonant.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B3B2E] mb-1">3. Simple Islamic Greeting Dialogue</h3>
                <p className="font-arabic text-xl text-[#0B3B2E] text-right mt-2">السَّلَامُ عَلَيْكُمْ — وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ</p>
                <p className="mt-1">Peace be upon you — And upon you be peace and the mercy of Allah.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-[#0B3B2E] font-semibold">
              Letter Recognition Drill
            </h2>
            <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-xl p-8 text-center">
              <span className="font-arabic text-7xl text-[#0B3B2E] leading-none">{quizItem.letter}</span>
              <p className="text-xs text-[#52615B] mt-3">Sound: {quizItem.soundGuide}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {quizChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => {
                    if (choice.id === quizItem.id) {
                      setQuizFeedback(`Correct! That letter is ${quizItem.name} (${quizItem.transliteration}).`);
                    } else {
                      setQuizFeedback(`Not quite — try again. Look at the example: ${quizItem.exampleMeaning}.`);
                    }
                  }}
                  className="px-3 py-2.5 rounded-lg border border-[#0B3B2E]/20 bg-white text-sm font-medium text-[#0B3B2E] hover:bg-[#E9F1ED] cursor-pointer"
                >
                  {choice.name}
                </button>
              ))}
            </div>
            {quizFeedback && <p className="text-xs text-[#0B3B2E] font-medium">{quizFeedback}</p>}
            <button
              type="button"
              onClick={() => {
                setQuizTarget((t) => t + 3);
                setQuizFeedback(null);
              }}
              className="w-full px-4 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] cursor-pointer"
            >
              Next letter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
