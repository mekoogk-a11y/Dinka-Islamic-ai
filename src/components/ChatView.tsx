import { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookMarked, MicOff, Plus, Send, Trash2 } from 'lucide-react';
import type {
  AIProviderId,
  ChatMessageItem,
  DialectInfo,
  ProviderStatusResponse,
} from '../types/domain';

interface ConversationThread {
  id: string;
  title: string;
  dialectId: string;
  provider: AIProviderId;
  messages: ChatMessageItem[];
  updatedAt: string;
}

interface ChatViewProps {
  dialects: DialectInfo[];
  selectedDialect: DialectInfo;
  onChangeDialect: (code: string) => void;
  onSyncConversation?: (thread: ConversationThread) => void;
}

const STARTER_PROMPTS = [
  'How do I perform Wudu step by step?',
  'Explain Tawheed in simple words for a beginner.',
  'What are the Five Pillars of Islam?',
  'What does Surah Al-Ikhlas (112) teach us?',
  'Tell me an authentic Hadith about good character.',
  'What is the meaning of "As-salamu alaykum" and "Alhamdulillah"?',
];

const STORAGE_KEY = 'dinka_islam_ai_conversations_v1';

export function ChatView({
  dialects,
  selectedDialect,
  onChangeDialect,
  onSyncConversation,
}: ChatViewProps) {
  const [providerStatus, setProviderStatus] = useState<ProviderStatusResponse | null>(null);
  const [provider, setProvider] = useState<AIProviderId>('gemini');
  const [threads, setThreads] = useState<ConversationThread[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ConversationThread[];
    } catch {
      // ignore invalid storage
    }
    return [];
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastCitations, setLastCitations] = useState<ChatMessageItem['citations']>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/providers')
      .then((res) => res.json())
      .then((data: ProviderStatusResponse) => {
        setProviderStatus(data);
        setProvider(data.defaultProvider);
      })
      .catch(() => {
        // leave default gemini
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 20)));
    } catch {
      // ignore storage quota errors
    }
  }, [threads]);

  useEffect(() => {
    const hasMessages = (threads.find((t) => t.id === activeId)?.messages.length ?? 0) > 0;
    if (hasMessages || loading) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeId, threads, loading]);

  const activeThread = threads.find((t) => t.id === activeId) ?? null;

  function startNewConversation() {
    setActiveId(null);
    setErrorMsg(null);
    setLastCitations([]);
  }

  function deleteConversation(id: string) {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setLastCitations([]);
    }
  }

  async function sendMessage(textOverride?: string) {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setInput('');
    setLoading(true);

    const now = new Date().toISOString();
    const userMsg: ChatMessageItem = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: trimmed,
      provider: 'rag',
      dialectId: selectedDialect.code,
      citations: [],
      createdAt: now,
    };

    const threadId = activeThread?.id ?? `conv-${Date.now()}`;
    const existingMessages = activeThread?.messages ?? [];

    const optimisticThread: ConversationThread = activeThread
      ? {
          ...activeThread,
          dialectId: selectedDialect.code,
          provider,
          messages: [...existingMessages, userMsg],
          updatedAt: now,
        }
      : {
          id: threadId,
          title: trimmed.slice(0, 56),
          dialectId: selectedDialect.code,
          provider,
          messages: [userMsg],
          updatedAt: now,
        };

    setThreads((prev) => [optimisticThread, ...prev.filter((t) => t.id !== threadId)]);
    setActiveId(threadId);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          dialect: selectedDialect.name,
          provider,
          history: existingMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
        provider?: 'gemini' | 'openai';
        citations?: ChatMessageItem['citations'];
      };

      const citations = data.citations ?? [];
      setLastCitations(citations);

      if (!response.ok || !data.reply) {
        const messageText = data.error || 'Unable to generate a response right now. Please try again.';
        setErrorMsg(messageText);
        const errMsgItem: ChatMessageItem = {
          id: `m-${Date.now()}-err`,
          role: 'assistant',
          content: messageText,
          provider: data.provider || provider,
          dialectId: selectedDialect.code,
          citations,
          createdAt: new Date().toISOString(),
          isError: true,
        };
        const updated: ConversationThread = {
          ...optimisticThread,
          messages: [...optimisticThread.messages, errMsgItem],
          updatedAt: new Date().toISOString(),
        };
        setThreads((prev) => [updated, ...prev.filter((t) => t.id !== threadId)]);
        return;
      }

      const assistantMsg: ChatMessageItem = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content: data.reply,
        provider: data.provider || provider,
        dialectId: selectedDialect.code,
        citations,
        createdAt: new Date().toISOString(),
      };

      const updated: ConversationThread = {
        ...optimisticThread,
        messages: [...optimisticThread.messages, assistantMsg],
        updatedAt: new Date().toISOString(),
      };
      setThreads((prev) => [updated, ...prev.filter((t) => t.id !== threadId)]);
      onSyncConversation?.(updated);
    } catch {
      setErrorMsg('Network error contacting the AI server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B3B2E]/10 mb-6">
        <div>
          <p className="text-xs font-medium text-[#8F6D2D] mb-1">
            Grounded RAG Assistant · Quran &amp; Authentic Sunnah Sources
          </p>
          <h1 className="font-display text-3xl text-[#0B3B2E] font-semibold">
            Islamic Knowledge Assistant
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="chat-dialect" className="text-xs font-medium text-[#52615B]">
              Dialect
            </label>
            <select
              id="chat-dialect"
              value={selectedDialect.code}
              onChange={(e) => onChangeDialect(e.target.value)}
              className="bg-white border border-[#0B3B2E]/20 rounded-lg px-3 py-1.5 text-xs font-medium text-[#17211D]"
            >
              {dialects.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center p-1 bg-[#F3EFE6] border border-[#0B3B2E]/10 rounded-lg" role="group" aria-label="AI provider">
            <button
              type="button"
              onClick={() => setProvider('gemini')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                provider === 'gemini' ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
              }`}
            >
              Gemini{providerStatus && !providerStatus.providers.gemini.configured ? ' (Not set)' : ''}
            </button>
            <button
              type="button"
              onClick={() => setProvider('openai')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                provider === 'openai' ? 'bg-white text-[#0B3B2E] shadow-xs' : 'text-[#52615B]'
              }`}
            >
              OpenAI{providerStatus && !providerStatus.providers.openai.configured ? ' (Not set)' : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Conversation History */}
        <aside className="lg:col-span-3 bg-white border border-[#0B3B2E]/10 rounded-2xl p-4">
          <button
            type="button"
            onClick={startNewConversation}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] transition-colors mb-4 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New conversation
          </button>

          <p className="text-xs font-medium text-[#52615B] mb-2 px-1">Recent conversations</p>
          {threads.length === 0 ? (
            <p className="text-xs text-[#52615B] px-1 py-3">
              No saved threads yet. Ask a question to begin learning.
            </p>
          ) : (
            <div className="space-y-1 max-h-[340px] overflow-y-auto">
              {threads.map((thread) => (
                <div
                  key={thread.id}
                  className={`flex items-center gap-1 rounded-lg px-2 py-2 text-xs transition-colors ${
                    activeId === thread.id
                      ? 'bg-[#E9F1ED] text-[#0B3B2E] font-medium'
                      : 'text-[#52615B] hover:bg-[#FAF8F3]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(thread.id);
                      const lastAssistant = [...thread.messages]
                        .reverse()
                        .find((m) => m.role === 'assistant');
                      setLastCitations(lastAssistant?.citations ?? []);
                      setErrorMsg(null);
                    }}
                    className="flex-1 text-left truncate cursor-pointer"
                  >
                    {thread.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete conversation ${thread.title}`}
                    onClick={() => deleteConversation(thread.id)}
                    className="p-1 text-[#52615B] hover:text-red-700 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Voice Transparency Notice */}
          <div className="mt-5 pt-4 border-t border-[#0B3B2E]/10">
            <div className="flex items-start gap-2 text-xs text-[#52615B]">
              <MicOff className="w-4 h-4 shrink-0 mt-0.5 text-[#8F6D2D]" />
              <p className="leading-relaxed">
                Text-based chat is active. Dinka voice input/output is prepared in the architecture and awaiting a verified compatible speech provider.
              </p>
            </div>
          </div>
        </aside>

        {/* Active Chat Panel */}
        <section className="lg:col-span-6 bg-white border border-[#0B3B2E]/10 rounded-2xl flex flex-col min-h-[540px] max-h-[720px]">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {(!activeThread || activeThread.messages.length === 0) && (
              <div className="py-4">
                <h2 className="font-display text-xl text-[#0B3B2E] font-semibold mb-2">
                  Ask calmly, learn with verified references
                </h2>
                <p className="text-sm text-[#52615B] leading-relaxed mb-6">
                  Every question retrieves relevant entries from the Quran, authentic Hadith, Tawheed, Five Pillars, Seerah, and Arabic knowledge base before generating an answer. Any draft Dinka phrasing is labeled as awaiting native-speaker review.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="text-left p-3 rounded-xl border border-[#0B3B2E]/12 bg-[#FAF8F3] hover:bg-[#E9F1ED] text-xs text-[#17211D] leading-relaxed transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeThread?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0B3B2E] text-[#FAF8F3]'
                      : msg.isError
                        ? 'bg-amber-50 border border-amber-300 text-amber-950'
                        : 'bg-[#FAF8F3] border border-[#0B3B2E]/10 text-[#17211D]'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <p className="text-[11px] font-medium text-[#8F6D2D] mb-1.5">
                      {msg.provider === 'openai' ? 'OpenAI' : 'Gemini'} · RAG-grounded · Draft Dinka requires native review
                    </p>
                  )}
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#FAF8F3] border border-[#0B3B2E]/10 rounded-2xl px-4 py-3 text-sm text-[#52615B]">
                  Searching verified knowledge base and preparing answer...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {errorMsg && (
            <div className="mx-5 mb-3 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-4 border-t border-[#0B3B2E]/10 flex items-center gap-3"
          >
            <label htmlFor="chat-input" className="sr-only">
              Ask an Islamic question
            </label>
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              placeholder="Ask about Islam, Quran, Wudu, Salah, Hadith, or Arabic..."
              className="flex-1 bg-[#FAF8F3] border border-[#0B3B2E]/20 rounded-xl px-4 py-2.5 text-sm text-[#17211D] placeholder:text-[#52615B]/70 focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B3B2E] text-[#FAF8F3] text-sm font-medium hover:bg-[#145342] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </section>

        {/* RAG Retrieved Sources Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-[#0B3B2E]/10 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <BookMarked className="w-4 h-4 text-[#8F6D2D]" />
            <h2 className="text-sm font-semibold text-[#0B3B2E]">Retrieved Sources</h2>
          </div>
          {lastCitations.length === 0 ? (
            <p className="text-xs text-[#52615B] leading-relaxed">
              Verified references from the Quran, authentic Hadith, and structured lessons retrieved for your question will appear here.
            </p>
          ) : (
            <div className="space-y-4">
              {lastCitations.map((cite, idx) => (
                <div key={`${cite.title}-${idx}`} className="pb-4 border-b border-[#0B3B2E]/10 last:border-b-0 last:pb-0">
                  <p className="text-[11px] text-[#8F6D2D] font-medium mb-1">
                    {cite.sourceType} · {cite.reference}
                  </p>
                  <h3 className="text-xs font-semibold text-[#0B3B2E] mb-1.5">{cite.title}</h3>
                  {cite.arabicText && (
                    <p className="font-arabic text-base text-[#17211D] text-right mb-1.5">
                      {cite.arabicText}
                    </p>
                  )}
                  <p className="text-[11px] text-[#52615B]">
                    Dinka status: awaiting native review
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
