import { useEffect, useState } from 'react';
import { Check, LogIn, LogOut, Plus, Shield, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { OperationType, handleFirestoreError } from '../utils/firestoreErrors';
import { sanitizeSlug, truncateText } from '../utils/validation';
import type {
  DialectInfo,
  FeedbackEntry,
  ProviderStatusResponse,
  TranslationDraft,
  UserRole,
} from '../types/domain';
import { APPROVED_KNOWLEDGE_BASE } from '../data/knowledgeBase';

interface AdminViewProps {
  user: User | null;
  userRole: UserRole;
  dialects: DialectInfo[];
  onSignIn: () => void;
  onSignOut: () => void;
  onRefreshDialects: () => void;
}

type AdminTab = 'translations' | 'dialects' | 'feedback' | 'sources';

export function AdminView({
  user,
  userRole,
  dialects,
  onSignIn,
  onSignOut,
  onRefreshDialects,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('translations');
  const [providerStatus, setProviderStatus] = useState<ProviderStatusResponse | null>(null);
  const [translations, setTranslations] = useState<TranslationDraft[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Translation submission form
  const [sourceType, setSourceType] = useState<TranslationDraft['sourceType']>('pillar');
  const [sourceId, setSourceId] = useState('pillar-shahada');
  const [dialectCode, setDialectCode] = useState(dialects[0]?.code || 'padang');
  const [englishText, setEnglishText] = useState('');
  const [dinkaText, setDinkaText] = useState('');
  const [arabicRef, setArabicRef] = useState('');

  // Dialect creation form (super_admin)
  const [newDialectName, setNewDialectName] = useState('');
  const [newDialectRegion, setNewDialectRegion] = useState('');
  const [newDialectNotes, setNewDialectNotes] = useState('');

  // Feedback form
  const [fbTopic, setFbTopic] = useState('');
  const [fbMessage, setFbMessage] = useState('');

  const isAdmin = userRole === 'super_admin';
  const isReviewer =
    userRole === 'super_admin' ||
    userRole === 'islamic_reviewer' ||
    userRole === 'dinka_reviewer';

  useEffect(() => {
    fetch('/api/providers')
      .then((res) => res.json())
      .then((data: ProviderStatusResponse) => setProviderStatus(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [user?.uid, isReviewer]);

  async function loadQueue() {
    try {
      const q = isReviewer
        ? query(collection(db, 'translations'), limit(50))
        : user
          ? query(collection(db, 'translations'), where('ownerId', '==', user.uid), limit(30))
          : query(collection(db, 'translations'), where('status', '==', 'approved'), limit(30));

      const snap = await getDocs(q);
      const list: TranslationDraft[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || ''),
          sourceType: (data.sourceType || 'pillar') as TranslationDraft['sourceType'],
          sourceId: String(data.sourceId || ''),
          dialectCode: String(data.dialectCode || 'padang'),
          arabicRef: String(data.arabicRef || ''),
          englishText: String(data.englishText || ''),
          dinkaText: String(data.dinkaText || ''),
          status: (data.status || 'pending') as TranslationDraft['status'],
          reviewerNote: String(data.reviewerNote || ''),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : '',
        };
      });
      setTranslations(list);
    } catch {
      // Unauthenticated or empty collection should stay calm
      setTranslations([]);
    }

    if (user) {
      try {
        const fbQ = isReviewer
          ? query(collection(db, 'feedback'), limit(40))
          : query(collection(db, 'feedback'), where('ownerId', '==', user.uid), limit(25));
        const fbSnap = await getDocs(fbQ);
        setFeedbackItems(
          fbSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: String(data.ownerId || ''),
              topic: String(data.topic || ''),
              message: String(data.message || ''),
              dialectCode: String(data.dialectCode || 'padang'),
              status: (data.status || 'open') as 'open' | 'reviewed',
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
            };
          }),
        );
      } catch {
        setFeedbackItems([]);
      }
    }
  }

  async function handleSubmitTranslation(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setNotice('Please sign in with Google to submit a Dinka translation draft.');
      return;
    }
    if (!englishText.trim() || !dinkaText.trim()) {
      setNotice('Please enter both the English reference text and proposed Dinka text.');
      return;
    }
    try {
      await addDoc(collection(db, 'translations'), {
        ownerId: user.uid,
        sourceType,
        sourceId: sourceId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || 'entry',
        dialectCode: sanitizeSlug(dialectCode),
        arabicRef: truncateText(arabicRef, 500),
        englishText: truncateText(englishText, 1500),
        dinkaText: truncateText(dinkaText, 1500),
        status: 'pending',
        reviewerNote: '',
        updatedAt: serverTimestamp(),
      });
      setEnglishText('');
      setDinkaText('');
      setArabicRef('');
      setNotice('Submitted to the Dinka translation review queue (status: pending).');
      await loadQueue();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'translations');
    }
  }

  async function handleReviewDecision(id: string, status: 'approved' | 'rejected') {
    if (!isReviewer) return;
    try {
      await updateDoc(doc(db, 'translations', id), {
        status,
        reviewerNote: status === 'approved' ? 'Approved by reviewer' : 'Needs revision before publication',
        updatedAt: serverTimestamp(),
      });
      setNotice(`Translation marked as ${status}.`);
      await loadQueue();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `translations/${id}`);
    }
  }

  async function handleAddDialect(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || !newDialectName.trim() || !newDialectRegion.trim()) return;
    const code = sanitizeSlug(newDialectName);
    try {
      await setDoc(doc(db, 'dialects', code), {
        code,
        name: truncateText(newDialectName, 100),
        region: truncateText(newDialectRegion, 160),
        status: 'reviewing',
        notes: truncateText(newDialectNotes, 500),
        updatedAt: serverTimestamp(),
      });
      setNewDialectName('');
      setNewDialectRegion('');
      setNewDialectNotes('');
      setNotice(`Dialect "${code}" saved.`);
      onRefreshDialects();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `dialects/${code}`);
    }
  }

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setNotice('Please sign in with Google to submit a scholarly question or feedback.');
      return;
    }
    if (!fbTopic.trim() || !fbMessage.trim()) {
      setNotice('Please fill in both topic and message.');
      return;
    }
    try {
      await addDoc(collection(db, 'feedback'), {
        ownerId: user.uid,
        topic: truncateText(fbTopic, 120),
        message: truncateText(fbMessage, 1500),
        dialectCode: sanitizeSlug(dialectCode),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      setFbTopic('');
      setFbMessage('');
      setNotice('Your question has been submitted for Islamic & Dinka review.');
      await loadQueue();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'feedback');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header & Auth */}
      <div className="border-b border-[#0B3B2E]/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            Role-Based Governance · Dinka Language &amp; Islamic Content Review
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
            Admin &amp; Review Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="text-right">
                <p className="text-sm font-medium text-[#0B3B2E]">{user.displayName || user.email}</p>
                <p className="text-xs text-[#52615B]">Role: {userRole}</p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#0B3B2E]/20 bg-white text-xs font-medium text-[#0B3B2E] hover:bg-[#FAF8F3] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          )}
        </div>
      </div>

      {/* Real Configuration Summary (Read-Only, Zero Key Input UI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#0B3B2E]/10 rounded-xl p-5">
          <p className="text-xs text-[#52615B] mb-1">Approved RAG Knowledge Docs</p>
          <p className="font-display text-2xl font-semibold text-[#0B3B2E] font-mono-tabular">
            {APPROVED_KNOWLEDGE_BASE.length}
          </p>
          <p className="text-xs text-[#52615B] mt-1">Quran · Hadith · Pillars · Seerah · Arabic</p>
        </div>
        <div className="bg-white border border-[#0B3B2E]/10 rounded-xl p-5">
          <p className="text-xs text-[#52615B] mb-1">Configured Dinka Dialects</p>
          <p className="font-display text-2xl font-semibold text-[#0B3B2E] font-mono-tabular">
            {dialects.length}
          </p>
          <p className="text-xs text-[#52615B] mt-1">Managed via Firestore dialect registry</p>
        </div>
        <div className="bg-white border border-[#0B3B2E]/10 rounded-xl p-5">
          <p className="text-xs text-[#52615B] mb-1">Server AI Providers</p>
          <p className="text-sm font-semibold text-[#0B3B2E] mt-1">
            Gemini: {providerStatus ? (providerStatus.providers.gemini.configured ? 'Configured' : 'Not set') : 'Checking'}
          </p>
          <p className="text-sm font-semibold text-[#0B3B2E]">
            OpenAI: {providerStatus ? (providerStatus.providers.openai.configured ? 'Configured' : 'Not set') : 'Checking'}
          </p>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-3 rounded-xl bg-[#E9F1ED] border border-[#0B3B2E]/20 text-sm text-[#0B3B2E]">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg">
        {([
          { id: 'translations', label: 'Dinka Translation Review' },
          { id: 'dialects', label: 'Dinka Dialects' },
          { id: 'feedback', label: 'Questions & Feedback' },
          { id: 'sources', label: 'AI Knowledge Sources' },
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

      {tab === 'translations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={(e) => void handleSubmitTranslation(e)} className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">
              Propose a Dinka translation
            </h2>
            <p className="text-xs text-[#52615B] leading-relaxed">
              Every submission enters the queue as <strong>pending</strong> until verified by a native Dinka speaker and Islamic reviewer.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tr-type" className="block text-xs font-medium text-[#52615B] mb-1">Module</label>
                <select
                  id="tr-type"
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as TranslationDraft['sourceType'])}
                  className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
                >
                  {['pillar', 'iman', 'tawheed', 'quran', 'hadith', 'seerah', 'arabic', 'daily', 'quiz'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tr-dialect" className="block text-xs font-medium text-[#52615B] mb-1">Dialect</label>
                <select
                  id="tr-dialect"
                  value={dialectCode}
                  onChange={(e) => setDialectCode(e.target.value)}
                  className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
                >
                  {dialects.map((d) => (
                    <option key={d.code} value={d.code}>{d.code}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="tr-id" className="block text-xs font-medium text-[#52615B] mb-1">Source ID</label>
              <input
                id="tr-id"
                type="text"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="tr-ar" className="block text-xs font-medium text-[#52615B] mb-1">Arabic reference (optional)</label>
              <input
                id="tr-ar"
                dir="rtl"
                type="text"
                value={arabicRef}
                onChange={(e) => setArabicRef(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-base font-arabic bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="tr-en" className="block text-xs font-medium text-[#52615B] mb-1">English reference meaning</label>
              <textarea
                id="tr-en"
                rows={2}
                value={englishText}
                onChange={(e) => setEnglishText(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="tr-dinka" className="block text-xs font-medium text-[#52615B] mb-1">Proposed Dinka wording</label>
              <textarea
                id="tr-dinka"
                rows={3}
                value={dinkaText}
                onChange={(e) => setDinkaText(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Submit for review
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">
              Review queue ({translations.length})
            </h2>
            {translations.length === 0 ? (
              <p className="text-sm text-[#52615B] py-4">
                No translation records in this view yet. Approved native translations will appear here once submitted and reviewed.
              </p>
            ) : (
              <div className="divide-y divide-[#0B3B2E]/10">
                {translations.map((tr) => (
                  <div key={tr.id} className="py-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#8F6D2D] font-medium">
                        {tr.sourceType} · {tr.sourceId} · {tr.dialectCode}
                      </span>
                      <span className="text-[#0B3B2E] font-medium">Status: {tr.status}</span>
                    </div>
                    <p className="text-sm text-[#52615B]">{tr.englishText}</p>
                    <p className="text-sm font-medium text-[#0B3B2E]">{tr.dinkaText}</p>
                    {isReviewer && tr.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleReviewDecision(tr.id, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-xs font-medium cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReviewDecision(tr.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-400 text-amber-900 text-xs font-medium cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Needs revision
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'dialects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">Supported Dinka Dialects</h2>
            <div className="divide-y divide-[#0B3B2E]/10">
              {dialects.map((d) => (
                <div key={d.code} className="py-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-[#0B3B2E]">{d.name}</h3>
                    <span className="text-xs text-[#8F6D2D]">{d.status}</span>
                  </div>
                  <p className="text-xs text-[#52615B] mt-1">{d.region}</p>
                  <p className="text-xs text-[#52615B] mt-1">{d.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={(e) => void handleAddDialect(e)} className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#8F6D2D]" />
              <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">Add Dialect (Super Admin)</h2>
            </div>
            <div>
              <label htmlFor="dl-name" className="block text-xs font-medium text-[#52615B] mb-1">Dialect name</label>
              <input
                id="dl-name"
                type="text"
                value={newDialectName}
                onChange={(e) => setNewDialectName(e.target.value)}
                placeholder="e.g., Gok Dinka"
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="dl-region" className="block text-xs font-medium text-[#52615B] mb-1">Primary region</label>
              <input
                id="dl-region"
                type="text"
                value={newDialectRegion}
                onChange={(e) => setNewDialectRegion(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="dl-notes" className="block text-xs font-medium text-[#52615B] mb-1">Notes</label>
              <textarea
                id="dl-notes"
                rows={2}
                value={newDialectNotes}
                onChange={(e) => setNewDialectNotes(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <button
              type="submit"
              disabled={!isAdmin}
              className="w-full px-4 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium disabled:opacity-45 cursor-pointer"
            >
              {isAdmin ? 'Save dialect' : 'Super Admin access required'}
            </button>
          </form>
        </div>
      )}

      {tab === 'feedback' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={(e) => void handleSubmitFeedback(e)} className="lg:col-span-5 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">Ask reviewers or report an issue</h2>
            <div>
              <label htmlFor="fb-topic" className="block text-xs font-medium text-[#52615B] mb-1">Topic</label>
              <input
                id="fb-topic"
                type="text"
                value={fbTopic}
                onChange={(e) => setFbTopic(e.target.value)}
                placeholder="Translation note, question, or citation check"
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <div>
              <label htmlFor="fb-msg" className="block text-xs font-medium text-[#52615B] mb-1">Message</label>
              <textarea
                id="fb-msg"
                rows={4}
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                className="w-full border border-[#0B3B2E]/20 rounded-lg px-3 py-2 text-sm bg-[#FAF8F3]"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] cursor-pointer"
            >
              Submit feedback
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">
              Submitted questions ({feedbackItems.length})
            </h2>
            {feedbackItems.length === 0 ? (
              <p className="text-sm text-[#52615B]">No questions submitted yet.</p>
            ) : (
              <div className="divide-y divide-[#0B3B2E]/10">
                {feedbackItems.map((fb) => (
                  <div key={fb.id} className="py-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#0B3B2E]">{fb.topic}</span>
                      <span className="text-[#8F6D2D]">{fb.status}</span>
                    </div>
                    <p className="text-sm text-[#52615B]">{fb.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'sources' && (
        <div className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 overflow-x-auto">
          <h2 className="font-display text-xl text-[#0B3B2E] font-semibold mb-4">
            Approved AI Knowledge Base Sources ({APPROVED_KNOWLEDGE_BASE.length})
          </h2>
          <table className="w-full text-left text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[#0B3B2E]/15 text-xs text-[#52615B]">
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Title</th>
                <th className="py-2 pr-4 font-medium">Reference</th>
                <th className="py-2 font-medium">Dinka Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3B2E]/8">
              {APPROVED_KNOWLEDGE_BASE.map((docItem) => (
                <tr key={docItem.id}>
                  <td className="py-2.5 pr-4 text-xs text-[#8F6D2D]">{docItem.sourceType}</td>
                  <td className="py-2.5 pr-4 font-medium text-[#0B3B2E]">{docItem.title}</td>
                  <td className="py-2.5 pr-4 text-xs text-[#52615B]">{docItem.reference}</td>
                  <td className="py-2.5 text-xs text-[#52615B]">Awaiting native review</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
