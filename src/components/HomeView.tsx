import { ArrowRight, BookOpen, CheckCircle2, Compass, GraduationCap, MessageSquare, ScrollText, ShieldCheck } from 'lucide-react';
import type { AppView, DialectInfo, InterfaceLanguage } from '../types/domain';
import { LEARNING_STAGES } from '../data/foundations';
import { calculateOverallProgress } from '../utils/rag';

const HERO_IMG = '/src/assets/images/hero_islamic_geometry_1797670515808.jpg';
const QURAN_IMG = '/src/assets/images/quran_manuscript_desk_1797670514994.jpg';
const COURTYARD_IMG = '/src/assets/images/mosque_courtyard_dawn_1797670515389.jpg';
const ARABIC_IMG = '/src/assets/images/arabic_calligraphy_tools_1797670516204.jpg';

interface HomeViewProps {
  onNavigate: (view: AppView, subTab?: string) => void;
  completedStageIds: string[];
  completedLessonIds: string[];
  completedArabicIds: string[];
  bookmarksCount: number;
  quizBestScore: number;
  selectedDialect: DialectInfo;
  dialects: DialectInfo[];
  onChangeDialect: (code: string) => void;
  interfaceLanguage: InterfaceLanguage;
  onChangeLanguage: (lang: InterfaceLanguage) => void;
}

export function HomeView({
  onNavigate,
  completedStageIds,
  completedLessonIds,
  completedArabicIds,
  bookmarksCount,
  quizBestScore,
  selectedDialect,
  dialects,
  onChangeDialect,
  interfaceLanguage,
  onChangeLanguage,
}: HomeViewProps) {
  const overallPct = calculateOverallProgress({
    completedLessons: completedLessonIds.length,
    totalLessons: 21,
    completedStages: completedStageIds.length,
    totalStages: LEARNING_STAGES.length,
    completedArabic: completedArabicIds.length,
    totalArabic: 28,
  });

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Split Section */}
      <section className="max-w-7xl mx-auto px-6 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm text-[#8F6D2D] font-medium mb-4">
                Islamic Knowledge in the Dinka Language · South Sudan, Sudan &amp; Diaspora
              </p>
              <h1
                className="font-display text-[#0B3B2E] font-semibold tracking-tight leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
              >
                Authentic Islamic education built for Dinka-speaking communities.
              </h1>
              <p className="text-base sm:text-lg text-[#52615B] leading-relaxed max-w-xl mb-8">
                Learn Tawheed, the Five Pillars of Islam, the Six Pillars of Iman, the Noble Quran, authentic Hadith, the Prophet’s Seerah, and Arabic—clearly separated between verified Arabic sources and Dinka explanations awaiting native-speaker approval.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('chat')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Ask Islamic AI
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('foundations', 'pillars')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#0B3B2E]/25 bg-white text-[#0B3B2E] text-sm font-medium hover:bg-[#E9F1ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Beginner Path
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dialect & Language Controls (below fold hero controls, never in header) */}
            <div className="pt-6 border-t border-[#0B3B2E]/10 flex flex-wrap items-end gap-6">
              <div>
                <label htmlFor="hero-dialect" className="block text-xs font-medium text-[#52615B] mb-1.5">
                  Dinka dialect
                </label>
                <select
                  id="hero-dialect"
                  value={selectedDialect.code}
                  onChange={(e) => onChangeDialect(e.target.value)}
                  className="bg-white border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm text-[#17211D] focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30"
                >
                  {dialects.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#52615B] mb-1.5">Interface language</span>
                <div className="inline-flex items-center p-1 rounded-lg bg-[#F3EFE6] border border-[#0B3B2E]/10">
                  {([
                    { id: 'dinka', label: 'Dinka (Review)' },
                    { id: 'en', label: 'English' },
                    { id: 'ar', label: 'العربية' },
                  ] as const).map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onChangeLanguage(lang.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        interfaceLanguage === lang.id
                          ? 'bg-white text-[#0B3B2E] shadow-xs'
                          : 'text-[#52615B] hover:text-[#0B3B2E]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#0B3B2E] min-h-[340px] lg:min-h-full">
            <img
              src={HERO_IMG}
              alt="Serene Islamic geometric sanctuary archway with deep emerald columns and morning sunlight"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B3B2E]/85 via-[#0B3B2E]/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-[#FAF8F3]">
              <p className="font-arabic text-2xl sm:text-3xl mb-1 text-right text-[#F5ECD8]">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="text-xs sm:text-sm text-[#FAF8F3]/85">
                Surah Al-Fatihah 1:1 · Verified Arabic text preserved verbatim
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Learning Progress Strip (Real State Only) */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 border-y border-[#0B3B2E]/10 py-6">
          <div>
            <p className="text-xs text-[#52615B] mb-1">Beginner Path</p>
            <p className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-mono-tabular">
              {completedStageIds.length} / {LEARNING_STAGES.length}
            </p>
            <p className="text-xs text-[#52615B] mt-0.5">Stages completed</p>
          </div>
          <div>
            <p className="text-xs text-[#52615B] mb-1">Overall Progress</p>
            <p className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-mono-tabular">
              {overallPct}%
            </p>
            <p className="text-xs text-[#52615B] mt-0.5">{completedLessonIds.length} lessons · {completedArabicIds.length} letters</p>
          </div>
          <div>
            <p className="text-xs text-[#52615B] mb-1">Saved Bookmarks</p>
            <p className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-mono-tabular">
              {bookmarksCount}
            </p>
            <p className="text-xs text-[#52615B] mt-0.5">Quran, Hadith &amp; lessons</p>
          </div>
          <div>
            <p className="text-xs text-[#52615B] mb-1">Best Quiz Score</p>
            <p className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-mono-tabular">
              {quizBestScore}%
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-medium text-[#8F6D2D] hover:underline mt-0.5 cursor-pointer"
            >
              Take a knowledge quiz
            </button>
          </div>
        </div>
      </section>

      {/* Featured Editorial Modules */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-[#8F6D2D] font-medium mb-2">Core Curriculum</p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
              Explore authentic Islamic knowledge
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-sm font-medium text-[#0B3B2E] hover:text-[#8F6D2D] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Translation Review &amp; Admin
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('quran')}
            className="group text-left bg-white border border-[#0B3B2E]/10 rounded-2xl overflow-hidden hover:border-[#0B3B2E]/30 transition-colors flex flex-col cursor-pointer"
          >
            <div className="aspect-[4/3] bg-[#0B3B2E] overflow-hidden">
              <img
                src={QURAN_IMG}
                alt="Carved walnut rahl book stand with deep emerald leather volume"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#52615B] mb-2">114 Surahs · Tafsir &amp; Bookmarks</p>
              <h3 className="font-display text-xl text-[#0B3B2E] font-semibold mb-2">Quran &amp; Tafsir</h3>
              <p className="text-sm text-[#52615B] leading-relaxed mb-4">
                Browse the complete index of 114 Surahs, study verified Arabic verses with Tafsir references, and bookmark your progress.
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3B2E]">
                Open Quran Library <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('seerah')}
            className="group text-left bg-white border border-[#0B3B2E]/10 rounded-2xl overflow-hidden hover:border-[#0B3B2E]/30 transition-colors flex flex-col cursor-pointer"
          >
            <div className="aspect-[4/3] bg-[#0B3B2E] overflow-hidden">
              <img
                src={COURTYARD_IMG}
                alt="Minimalist white limestone mosque courtyard at dawn with emerald reflecting pool"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#52615B] mb-2">10 Chapters · Wudu &amp; Salah</p>
              <h3 className="font-display text-xl text-[#0B3B2E] font-semibold mb-2">Seerah &amp; Daily Life</h3>
              <p className="text-sm text-[#52615B] leading-relaxed mb-4">
                Follow the life and mercy of Prophet Muhammad ﷺ chronologically and practice Wudu, Salah, manners, and daily ethics.
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3B2E]">
                Explore Seerah <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('arabic')}
            className="group text-left bg-white border border-[#0B3B2E]/10 rounded-2xl overflow-hidden hover:border-[#0B3B2E]/30 transition-colors flex flex-col cursor-pointer"
          >
            <div className="aspect-[4/3] bg-[#0B3B2E] overflow-hidden">
              <img
                src={ARABIC_IMG}
                alt="Traditional bamboo reed pens and brass inkwell on emerald stone desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#52615B] mb-2">28 Letters · Vocabulary &amp; Grammar</p>
              <h3 className="font-display text-xl text-[#0B3B2E] font-semibold mb-2">Arabic Through Dinka</h3>
              <p className="text-sm text-[#52615B] leading-relaxed mb-4">
                Master the Arabic alphabet, letter forms, sounds, daily Islamic expressions, and pronunciation tips tailored for learners.
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3B2E]">
                Enter Arabic School <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </div>

        {/* Secondary Text-Led Curriculum Index */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {[
            { icon: Compass, title: 'Five Pillars of Islam', meta: 'Shahada · Salah · Zakat · Sawm · Hajj', action: () => onNavigate('foundations', 'pillars') },
            { icon: ShieldCheck, title: 'Tawheed & Aqeedah', meta: 'Rububiyyah · Uluhiyyah · Asma wa-Sifat', action: () => onNavigate('foundations', 'tawheed') },
            { icon: ScrollText, title: 'Six Pillars of Iman', meta: 'Allah · Angels · Books · Messengers · Qadar', action: () => onNavigate('foundations', 'iman') },
            { icon: BookOpen, title: 'Hadith Library', meta: 'Bukhari · Muslim · Abu Dawud · Tirmidhi', action: () => onNavigate('hadith') },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.action}
                className="text-left p-5 bg-white border border-[#0B3B2E]/10 rounded-xl hover:border-[#0B3B2E]/35 transition-colors cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#8F6D2D] mb-3" />
                <h3 className="font-semibold text-[#0B3B2E] text-base mb-1">{card.title}</h3>
                <p className="text-xs text-[#52615B] leading-relaxed">{card.meta}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 9-Stage Beginner Learning Path */}
      <section className="islamic-lattice-bg text-[#FAF8F3] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm text-[#E5C98E] font-medium mb-2">Guided Curriculum</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF8F3]">
                Nine-stage beginner learning path
              </h2>
            </div>
            <p className="text-sm text-[#FAF8F3]/75 max-w-md">
              A clear step-by-step journey created for new Muslims and seekers beginning their Islamic studies in simple language.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEARNING_STAGES.map((stage) => {
              const done = completedStageIds.includes(stage.id);
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onNavigate(stage.targetView, stage.subTab)}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#145342] border-[#C6A15B]/70'
                      : 'bg-[#FAF8F3]/6 border-[#FAF8F3]/15 hover:bg-[#FAF8F3]/12'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="text-xs font-mono-tabular text-[#E5C98E]">
                      Stage {String(stage.number).padStart(2, '0')} · {stage.estimatedMinutes} min
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#E5C98E] shrink-0" />}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#FAF8F3] mb-1">
                    {stage.title}
                  </h3>
                  <p className="font-arabic text-base text-[#E5C98E]/90 text-right mb-2">
                    {stage.arabicTitle}
                  </p>
                  <p className="text-xs text-[#FAF8F3]/80 leading-relaxed">{stage.goal}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Integrity & Founder Preview */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-[#0B3B2E]/10 rounded-2xl p-8 sm:p-10">
          <div className="lg:col-span-8">
            <p className="text-sm text-[#8F6D2D] font-medium mb-2">Religious Accuracy &amp; Community Review</p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#0B3B2E] font-semibold mb-3">
              Verified Arabic references. Honest Dinka translation governance.
            </h2>
            <p className="text-sm sm:text-base text-[#52615B] leading-relaxed max-w-2xl mb-4">
              Every Quranic verse and Hadith citation is separated clearly from educational commentary. No AI-generated Dinka wording is ever presented as a verified religious translation until approved by qualified native Dinka reviewers.
            </p>
            <p className="text-sm text-[#52615B]">
              Founded and designed by <strong className="text-[#0B3B2E]">Kamal Jaafar Zakaria (كمال جعفر زكريا)</strong> · WhatsApp: <span className="font-mono-tabular">00249919980435</span>
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              Learn Wudu &amp; Salah
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#0B3B2E]/20 text-[#0B3B2E] text-sm font-medium hover:bg-[#F3EFE6] transition-colors cursor-pointer"
            >
              About This Initiative
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
