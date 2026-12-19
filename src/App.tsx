import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import { OperationType, handleFirestoreError } from './utils/firestoreErrors';
import { DEFAULT_DIALECTS } from './data/foundations';
import { formatWhatsAppUrl } from './utils/rag';
import type {
  AppView,
  BookmarkRecord,
  DialectInfo,
  InterfaceLanguage,
  UserRole,
} from './types/domain';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandMark } from './components/BrandMark';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { FoundationsView } from './components/FoundationsView';
import { QuranView } from './components/QuranView';
import { HadithView } from './components/HadithView';
import { SeerahView } from './components/SeerahView';
import { ArabicView } from './components/ArabicView';
import { DailyLifeView } from './components/DailyLifeView';
import { QuizView } from './components/QuizView';
import { AdminView } from './components/AdminView';
import { AboutView } from './components/AboutView';

const PROGRESS_STORAGE_KEY = 'dinka_islam_ai_progress_v1';
const BOOKMARKS_STORAGE_KEY = 'dinka_islam_ai_bookmarks_v1';

interface LocalProgress {
  completedLessonIds: string[];
  completedStageIds: string[];
  completedArabicIds: string[];
  quizBestScore: number;
  quizAttemptsCount: number;
}

const EMPTY_PROGRESS: LocalProgress = {
  completedLessonIds: [],
  completedStageIds: [],
  completedArabicIds: [],
  quizBestScore: 0,
  quizAttemptsCount: 0,
};

function AppShell() {
  const [view, setView] = useState<AppView>('home');
  const [foundationsTab, setFoundationsTab] = useState<string>('pillars');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dialects, setDialects] = useState<DialectInfo[]>(DEFAULT_DIALECTS);
  const [dialectCode, setDialectCode] = useState<string>('padang');
  const [interfaceLanguage, setInterfaceLanguage] = useState<InterfaceLanguage>('dinka');

  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('user');

  const [progress, setProgress] = useState<LocalProgress>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) return { ...EMPTY_PROGRESS, ...(JSON.parse(saved) as Partial<LocalProgress>) };
    } catch {
      // ignore
    }
    return EMPTY_PROGRESS;
  });

  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as BookmarkRecord[];
    } catch {
      // ignore
    }
    return [];
  });

  const selectedDialect = dialects.find((d) => d.code === dialectCode) ?? dialects[0];

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  async function loadDialects() {
    try {
      const snap = await getDocs(query(collection(db, 'dialects'), limit(30)));
      if (!snap.empty) {
        const fetched: DialectInfo[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: String(data.code || d.id),
            name: String(data.name || d.id),
            region: String(data.region || ''),
            status: (data.status || 'reviewing') as DialectInfo['status'],
            notes: String(data.notes || ''),
          };
        });
        const merged = new Map<string, DialectInfo>();
        for (const item of DEFAULT_DIALECTS) merged.set(item.code, item);
        for (const item of fetched) merged.set(item.code, item);
        setDialects(Array.from(merged.values()));
      }
    } catch {
      // fallback cleanly to default dialects
    }
  }

  useEffect(() => {
    void loadDialects();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setUserRole('user');
        return;
      }

      // Check bootstrapped admin or trusted /admins doc
      const isBootstrapAdmin =
        currentUser.emailVerified && currentUser.email === 'mekoogk@gmail.com';
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const initialRole: UserRole = isBootstrapAdmin ? 'super_admin' : 'user';
          await setDoc(userDocRef, {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Learner').slice(0, 120),
            email: (currentUser.email || '').slice(0, 254),
            role: initialRole,
            preferredDialect: dialectCode,
            interfaceLanguage,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUserRole(initialRole);
        } else {
          const role = (snap.data().role || 'user') as UserRole;
          setUserRole(isBootstrapAdmin ? 'super_admin' : role);
        }

        // Load saved progress from Firestore
        const progSnap = await getDoc(doc(db, 'progress', currentUser.uid));
        if (progSnap.exists()) {
          const p = progSnap.data();
          setProgress({
            completedLessonIds: Array.isArray(p.completedLessonIds) ? p.completedLessonIds : [],
            completedStageIds: Array.isArray(p.completedStageIds) ? p.completedStageIds : [],
            completedArabicIds: Array.isArray(p.completedArabicIds) ? p.completedArabicIds : [],
            quizBestScore: typeof p.quizBestScore === 'number' ? p.quizBestScore : 0,
            quizAttemptsCount: typeof p.quizAttemptsCount === 'number' ? p.quizAttemptsCount : 0,
          });
        }

        // Load bookmarks
        const bmSnap = await getDocs(
          query(collection(db, 'bookmarks'), where('ownerId', '==', currentUser.uid), limit(60)),
        );
        if (!bmSnap.empty) {
          setBookmarks(
            bmSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                itemType: data.itemType as BookmarkRecord['itemType'],
                itemId: String(data.itemId || ''),
                title: String(data.title || ''),
                reference: String(data.reference || ''),
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
              };
            }),
          );
        }
      } catch (err) {
        console.error('Auth sync note:', err);
      }
    });
    return unsub;
  }, []);

  async function syncProgress(next: LocalProgress) {
    if (!user || !user.emailVerified) return;
    try {
      await setDoc(doc(db, 'progress', user.uid), {
        ownerId: user.uid,
        completedLessonIds: next.completedLessonIds.slice(0, 100),
        completedStageIds: next.completedStageIds.slice(0, 20),
        completedArabicIds: next.completedArabicIds.slice(0, 60),
        quizBestScore: Math.min(100, Math.max(0, next.quizBestScore)),
        quizAttemptsCount: Math.min(10000, Math.max(0, next.quizAttemptsCount)),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `progress/${user.uid}`);
    }
  }

  function handleNavigate(nextView: AppView, subTab?: string) {
    if (nextView === 'foundations' && subTab) {
      setFoundationsTab(subTab);
    }
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleToggleLesson(id: string, stageId?: string) {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(id);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((x) => x !== id)
        : [...prev.completedLessonIds, id];
      const completedStageIds =
        stageId && !exists && !prev.completedStageIds.includes(stageId)
          ? [...prev.completedStageIds, stageId]
          : prev.completedStageIds;
      const next = { ...prev, completedLessonIds, completedStageIds };
      void syncProgress(next);
      return next;
    });
  }

  function handleMarkStageDone(stageId: string) {
    setProgress((prev) => {
      if (prev.completedStageIds.includes(stageId)) return prev;
      const next = { ...prev, completedStageIds: [...prev.completedStageIds, stageId] };
      void syncProgress(next);
      return next;
    });
  }

  function handleToggleArabic(id: string) {
    setProgress((prev) => {
      const exists = prev.completedArabicIds.includes(id);
      const completedArabicIds = exists
        ? prev.completedArabicIds.filter((x) => x !== id)
        : [...prev.completedArabicIds, id];
      const completedStageIds =
        completedArabicIds.length >= 5 && !prev.completedStageIds.includes('stage-8')
          ? [...prev.completedStageIds, 'stage-8']
          : prev.completedStageIds;
      const next = { ...prev, completedArabicIds, completedStageIds };
      void syncProgress(next);
      return next;
    });
  }

  function handleCompleteQuiz(
    level: 'beginner' | 'intermediate' | 'advanced' | 'daily',
    score: number,
    total: number,
  ) {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    setProgress((prev) => {
      const completedStageIds =
        !prev.completedStageIds.includes('stage-9')
          ? [...prev.completedStageIds, 'stage-9']
          : prev.completedStageIds;
      const next: LocalProgress = {
        ...prev,
        completedStageIds,
        quizBestScore: Math.max(prev.quizBestScore, pct),
        quizAttemptsCount: prev.quizAttemptsCount + 1,
      };
      void syncProgress(next);
      return next;
    });

    if (user && user.emailVerified) {
      const attemptId = `attempt-${Date.now()}`;
      setDoc(doc(db, 'quizAttempts', attemptId), {
        ownerId: user.uid,
        level,
        score,
        total,
        createdAt: serverTimestamp(),
      }).catch((err) => console.error('Quiz attempt save failed:', err));
    }
  }

  async function handleToggleBookmark(item: Omit<BookmarkRecord, 'id' | 'createdAt'>) {
    const existing = bookmarks.find(
      (b) => b.itemType === item.itemType && b.itemId === item.itemId,
    );
    if (existing) {
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
      if (user && user.emailVerified) {
        try {
          await deleteDoc(doc(db, 'bookmarks', existing.id));
        } catch (err) {
          console.error('Delete bookmark error:', err);
        }
      }
      return;
    }

    const id = `bm-${item.itemType}-${item.itemId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const created: BookmarkRecord = {
      ...item,
      id,
      createdAt: new Date().toISOString(),
    };
    setBookmarks((prev) => [created, ...prev]);

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'bookmarks', id), {
          ownerId: user.uid,
          itemType: item.itemType,
          itemId: item.itemId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
          title: item.title.slice(0, 200),
          reference: item.reference.slice(0, 200),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `bookmarks/${id}`);
      }
    }
  }

  async function handleSignIn() {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Sign-in failed:', err);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  const navLinks: Array<{ label: string; target: AppView }> = [
    { label: 'Learn', target: 'foundations' },
    { label: 'Quran', target: 'quran' },
    { label: 'Hadith', target: 'hadith' },
    { label: 'Arabic', target: 'arabic' },
    { label: 'Quizzes', target: 'quiz' },
  ];

  return (
    <div className="min-h-screen flex flex-col ivory-lattice-bg text-[#17211D]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur border-b border-[#0B3B2E]/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="inline-flex items-center gap-2.5 text-[#0B3B2E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            <span className="font-display font-semibold text-lg tracking-tight">
              DINKA ISLAM AI
            </span>
          </button>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52615B]" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => handleNavigate(link.target)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                  view === link.target
                    ? 'text-[#0B3B2E] border-b border-[#B0893D]'
                    : 'hover:text-[#0B3B2E]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action (+ mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('chat')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-xs font-medium hover:bg-[#145342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask AI
            </button>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg border border-[#0B3B2E]/15 text-[#0B3B2E]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#0B3B2E]/10 bg-[#FAF8F3] px-6 py-4 space-y-2">
            {[
              { label: 'Home', target: 'home' as AppView },
              { label: 'Ask Islamic AI', target: 'chat' as AppView },
              { label: 'Pillars & Tawheed', target: 'foundations' as AppView },
              { label: 'Quran & Tafsir', target: 'quran' as AppView },
              { label: 'Hadith Library', target: 'hadith' as AppView },
              { label: 'Seerah', target: 'seerah' as AppView },
              { label: 'Arabic School', target: 'arabic' as AppView },
              { label: 'Daily Life (Wudu & Salah)', target: 'daily' as AppView },
              { label: 'Islamic Quizzes', target: 'quiz' as AppView },
              { label: 'Admin & Review', target: 'admin' as AppView },
              { label: 'About', target: 'about' as AppView },
            ].map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavigate(item.target)}
                className="block w-full text-left py-2 text-sm font-medium text-[#0B3B2E] border-b border-[#0B3B2E]/6 last:border-b-0"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            completedStageIds={progress.completedStageIds}
            completedLessonIds={progress.completedLessonIds}
            completedArabicIds={progress.completedArabicIds}
            bookmarksCount={bookmarks.length}
            quizBestScore={progress.quizBestScore}
            selectedDialect={selectedDialect}
            dialects={dialects}
            onChangeDialect={setDialectCode}
            interfaceLanguage={interfaceLanguage}
            onChangeLanguage={setInterfaceLanguage}
          />
        )}
        {view === 'chat' && (
          <ChatView
            dialects={dialects}
            selectedDialect={selectedDialect}
            onChangeDialect={setDialectCode}
          />
        )}
        {view === 'foundations' && (
          <FoundationsView
            initialTab={foundationsTab}
            completedLessonIds={progress.completedLessonIds}
            onToggleLesson={handleToggleLesson}
          />
        )}
        {view === 'quran' && (
          <QuranView
            bookmarks={bookmarks}
            onToggleBookmark={(item) => void handleToggleBookmark(item)}
            onMarkStageDone={handleMarkStageDone}
          />
        )}
        {view === 'hadith' && (
          <HadithView
            bookmarks={bookmarks}
            onToggleBookmark={(item) => void handleToggleBookmark(item)}
          />
        )}
        {view === 'seerah' && (
          <SeerahView
            completedLessonIds={progress.completedLessonIds}
            onToggleLesson={handleToggleLesson}
          />
        )}
        {view === 'arabic' && (
          <ArabicView
            completedArabicIds={progress.completedArabicIds}
            onToggleArabic={handleToggleArabic}
          />
        )}
        {view === 'daily' && (
          <DailyLifeView
            completedLessonIds={progress.completedLessonIds}
            onToggleLesson={handleToggleLesson}
          />
        )}
        {view === 'quiz' && (
          <QuizView
            quizBestScore={progress.quizBestScore}
            quizAttemptsCount={progress.quizAttemptsCount}
            onCompleteQuiz={handleCompleteQuiz}
          />
        )}
        {view === 'admin' && (
          <AdminView
            user={user}
            userRole={userRole}
            dialects={dialects}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onRefreshDialects={() => void loadDialects()}
          />
        )}
        {view === 'about' && <AboutView />}
      </main>

      {/* Footer with Required Founder Identity & WhatsApp */}
      <footer className="bg-[#0B3B2E] text-[#FAF8F3] mt-12">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <BrandMark className="w-7 h-7" />
              <span className="font-display font-semibold text-lg">DINKA ISLAM AI</span>
            </div>
            <p className="text-sm text-[#FAF8F3]/80 leading-relaxed max-w-xs">
              An Islamic Educational Initiative for Dinka-Speaking Communities.
            </p>
          </div>

          <div className="space-y-2 text-sm text-[#FAF8F3]/80">
            <p className="text-[#E5C98E] font-medium text-xs mb-2">Modules</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <button type="button" onClick={() => handleNavigate('seerah')} className="text-left hover:text-white cursor-pointer">Seerah</button>
              <button type="button" onClick={() => handleNavigate('daily')} className="text-left hover:text-white cursor-pointer">Wudu &amp; Salah</button>
              <button type="button" onClick={() => handleNavigate('quran')} className="text-left hover:text-white cursor-pointer">Quran &amp; Tafsir</button>
              <button type="button" onClick={() => handleNavigate('admin')} className="text-left hover:text-white cursor-pointer">Admin &amp; Review</button>
              <button type="button" onClick={() => handleNavigate('hadith')} className="text-left hover:text-white cursor-pointer">Hadith Library</button>
              <button type="button" onClick={() => handleNavigate('about')} className="text-left hover:text-white cursor-pointer">About Project</button>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-[#E5C98E] font-medium text-xs">Designed and Developed by</p>
            <p className="font-semibold">Kamal Jaafar Zakaria</p>
            <p className="font-arabic text-lg text-[#E5C98E] text-left">كمال جعفر زكريا</p>
            <a
              href={formatWhatsAppUrl('00249919980435')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-[#FAF8F3]/90 hover:text-white pt-1 font-mono-tabular"
            >
              <MessageCircle className="w-4 h-4 text-[#E5C98E]" />
              WhatsApp: 00249919980435
            </a>
          </div>
        </div>
        <div className="border-t border-[#FAF8F3]/12">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#FAF8F3]/65">
            <span>© {new Date().getFullYear()} DINKA ISLAM AI. All rights reserved.</span>
            <span>Verified Arabic sources · Dinka explanations reviewed by native speakers</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
