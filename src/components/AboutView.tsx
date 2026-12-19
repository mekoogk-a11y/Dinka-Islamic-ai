import { MessageCircle } from 'lucide-react';
import { formatWhatsAppUrl } from '../utils/rag';

export function AboutView() {
  const waUrl = formatWhatsAppUrl(
    '00249919980435',
    'As-salamu alaykum, I am contacting you regarding DINKA ISLAM AI.',
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-medium text-[#8F6D2D] mb-1">About the Initiative</p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#0B3B2E] font-semibold">
          DINKA ISLAM AI
        </h1>
        <p className="text-base text-[#52615B] mt-2">
          Islamic Knowledge in the Dinka Language.
        </p>
      </div>

      <section className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl text-[#0B3B2E] font-semibold">Mission &amp; Principles</h2>
        <p className="text-sm sm:text-base text-[#52615B] leading-relaxed">
          DINKA ISLAM AI is an Islamic educational platform dedicated to Dinka-speaking communities in South Sudan, Sudan, and around the world. It teaches foundational Sunni Islam clearly and respectfully—helping beginners understand Tawheed, the Five Pillars of Islam, the Six Pillars of Iman, the Noble Quran, authentic Hadith, the Prophet’s Seerah, and the Arabic language.
        </p>
        <ul className="space-y-2 text-sm text-[#17211D] pt-2">
          <li>· Verified Arabic Quranic text and authenticated Hadith references are strictly separated from translations and commentary.</li>
          <li>· No AI-generated Dinka wording is ever presented as a verified religious translation without native Dinka reviewer approval.</li>
          <li>· Complex personal rulings (fatwas) are always deferred to qualified Islamic scholars and local Imams.</li>
          <li>· No human photographs or portraits are used on this platform.</li>
        </ul>
      </section>

      <section className="bg-[#0B3B2E] text-[#FAF8F3] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="text-xs text-[#E5C98E] mb-1">Founder and Designer</p>
          <h2 className="font-display text-2xl font-semibold">Kamal Jaafar Zakaria</h2>
          <p className="font-arabic text-xl text-[#E5C98E] text-left mt-1">كمال جعفر زكريا</p>
          <p className="text-sm text-[#FAF8F3]/80 mt-2 font-mono-tabular">
            WhatsApp: 00249919980435
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FAF8F3] text-[#0B3B2E] text-sm font-medium hover:bg-[#F5ECD8] transition-colors shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          Contact on WhatsApp
        </a>
      </section>

      <section className="bg-white border border-[#0B3B2E]/10 rounded-2xl p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-xl text-[#0B3B2E] font-semibold">
          Required Native Validation &amp; Future Integrations
        </h2>
        <ul className="space-y-2 text-sm text-[#52615B]">
          <li>1. Native Dinka speaker validation across Padang, Rek, Bor, Agar, Twic, and Malual dialects before publishing approved translations.</li>
          <li>2. Verified full 114-Surah Arabic verse corpus import (currently core foundational Surahs have full verified Arabic text).</li>
          <li>3. Compatible Dinka speech-to-text (STT) and text-to-speech (TTS) provider integration when available.</li>
          <li>4. Optional OpenAI server-side key (`OPENAI_API_KEY`) configuration in hosting environment variables to activate the OpenAI selector alongside Gemini.</li>
        </ul>
      </section>
    </div>
  );
}
