// server.ts
import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

// src/data/foundations.ts
var FIVE_PILLARS = [
  {
    id: "pillar-shahada",
    number: 1,
    title: "Shahada \u2014 Testimony of Faith",
    arabicTerm: "\u0627\u0644\u0634\u064E\u0651\u0647\u064E\u0627\u062F\u064E\u0629",
    transliteration: "Ash-Shahadah",
    summary: "The sincere declaration that there is no deity worthy of worship except Allah, and that Muhammad \uFDFA is the Messenger of Allah. It is the doorway into Islam and the foundation of every act of worship.",
    practicalSteps: [
      "Understand its meaning: Allah alone deserves worship, and we follow the authentic guidance of Muhammad \uFDFA.",
      "Accept it sincerely in the heart with certainty, free of doubt.",
      "Pronounce it clearly with the tongue when entering Islam and recall it in every daily prayer.",
      "Live by its commitment: worship Allah alone and avoid associating partners with Him."
    ],
    examples: [
      'Saying "La ilaha illallah, Muhammadur Rasulullah" sincerely before witnesses when embracing Islam.',
      "Repeating the testimony inside the Tashahhud during each daily prayer."
    ],
    evidenceRef: "Sahih al-Bukhari 8; Sahih Muslim 16",
    evidenceArabic: "\u0628\u064F\u0646\u0650\u064A\u064E \u0627\u0644\u0625\u0650\u0633\u0652\u0644\u0627\u064E\u0645\u064F \u0639\u064E\u0644\u064E\u0649 \u062E\u064E\u0645\u0652\u0633\u064D: \u0634\u064E\u0647\u064E\u0627\u062F\u064E\u0629\u0650 \u0623\u064E\u0646\u0652 \u0644\u0627\u064E \u0625\u0650\u0644\u064E\u0647\u064E \u0625\u0650\u0644\u0627\u064E\u0651 \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0648\u064E\u0623\u064E\u0646\u064E\u0651 \u0645\u064F\u062D\u064E\u0645\u064E\u0651\u062F\u064B\u0627 \u0631\u064E\u0633\u064F\u0648\u0644\u064F \u0627\u0644\u0644\u064E\u0651\u0647\u0650...",
    dinkaReviewNote: 'Dinka translation draft is awaiting verification by qualified native Dinka speakers to ensure accurate theological rendering of "worship" and "messenger" across dialects.',
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "What are the two parts of the Shahada?",
      options: [
        "Belief in angels and fasting",
        "No deity is worthy of worship except Allah, and Muhammad \uFDFA is His Messenger",
        "Giving charity and traveling to Makkah"
      ],
      correctIndex: 1,
      explanation: "The Shahada affirms pure monotheism (worship of Allah alone) and acceptance of Prophet Muhammad \uFDFA as His final Messenger."
    }
  },
  {
    id: "pillar-salah",
    number: 2,
    title: "Salah \u2014 Five Daily Prayers",
    arabicTerm: "\u0627\u0644\u0635\u064E\u0651\u0644\u064E\u0627\u0629",
    transliteration: "As-Salah",
    summary: "The five obligatory prayers performed every day at prescribed times: Fajr (dawn), Dhuhr (midday), Asr (afternoon), Maghrib (sunset), and Isha (night). Salah connects the believer directly to Allah.",
    practicalSteps: [
      "Ensure cleanliness of body, clothes, and place of prayer, and perform Wudu.",
      "Face the Qiblah (direction of the Kaaba in Makkah).",
      'Make the intention in the heart and begin with "Allahu Akbar".',
      "Recite Surah Al-Fatihah and follow the pillars of standing, bowing (Ruku), prostrating (Sujud), and sitting calmly.",
      "Conclude with the Salam to the right and left."
    ],
    examples: [
      "Fajr has 2 rakahs, Dhuhr 4, Asr 4, Maghrib 3, and Isha 4.",
      "If a beginner does not yet know Arabic well, they learn Al-Fatihah gradually while praying with sincerity."
    ],
    evidenceRef: "Quran 2:43; Sahih al-Bukhari 8",
    evidenceArabic: "\u0648\u064E\u0623\u064E\u0642\u0650\u064A\u0645\u064F\u0648\u0627 \u0627\u0644\u0635\u064E\u0651\u0644\u064E\u0627\u0629\u064E \u0648\u064E\u0622\u062A\u064F\u0648\u0627 \u0627\u0644\u0632\u064E\u0651\u0643\u064E\u0627\u0629\u064E \u0648\u064E\u0627\u0631\u0652\u0643\u064E\u0639\u064F\u0648\u0627 \u0645\u064E\u0639\u064E \u0627\u0644\u0631\u064E\u0651\u0627\u0643\u0650\u0639\u0650\u064A\u0646\u064E",
    dinkaReviewNote: "Awaiting native Dinka speaker review for step-by-step prayer movement phrasing and names of the five daily prayers.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "How many obligatory daily prayers are prescribed in Islam?",
      options: ["Three", "Five", "Seven"],
      correctIndex: 1,
      explanation: "Allah prescribed five daily prayers: Fajr, Dhuhr, Asr, Maghrib, and Isha."
    }
  },
  {
    id: "pillar-zakat",
    number: 3,
    title: "Zakat \u2014 Obligatory Charity",
    arabicTerm: "\u0627\u0644\u0632\u064E\u0651\u0643\u064E\u0627\u0629",
    transliteration: "Az-Zakah",
    summary: "An annual obligation on eligible Muslims whose savings and qualifying wealth reach the Nisab threshold and remain above it for one lunar year (typically 2.5%). Zakat purifies wealth and supports the poor and needy.",
    practicalSteps: [
      "Check if your net zakatable savings or trade goods exceed the Nisab threshold.",
      "Wait one full lunar year (Hawl) while staying above Nisab.",
      "Calculate 2.5% of the eligible wealth.",
      "Distribute it to the eight eligible categories mentioned in Surah At-Tawbah (9:60)."
    ],
    examples: [
      "Those who do not hold wealth at the Nisab level are not obliged to pay Zakat.",
      "Livestock and agricultural harvests have specific classical calculations taught by scholars."
    ],
    evidenceRef: "Quran 9:60; Quran 9:103",
    evidenceArabic: "\u062E\u064F\u0630\u0652 \u0645\u0650\u0646\u0652 \u0623\u064E\u0645\u0652\u0648\u064E\u0627\u0644\u0650\u0647\u0650\u0645\u0652 \u0635\u064E\u062F\u064E\u0642\u064E\u0629\u064B \u062A\u064F\u0637\u064E\u0647\u0650\u0651\u0631\u064F\u0647\u064F\u0645\u0652 \u0648\u064E\u062A\u064F\u0632\u064E\u0643\u0650\u0651\u064A\u0647\u0650\u0645 \u0628\u0650\u0647\u064E\u0627",
    dinkaReviewNote: "Awaiting native Dinka speaker review, including respectful pastoral and community examples familiar in South Sudan and Sudan.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Who is required to pay Zakat on savings?",
      options: [
        "Every person regardless of wealth",
        "Eligible Muslims whose qualifying wealth meets the Nisab for a lunar year",
        "Only travelers"
      ],
      correctIndex: 1,
      explanation: "Zakat is obligatory only when eligible wealth meets the minimum threshold (Nisab) for a full lunar year."
    }
  },
  {
    id: "pillar-sawm",
    number: 4,
    title: "Sawm \u2014 Fasting in Ramadan",
    arabicTerm: "\u0627\u0644\u0635\u064E\u0651\u0648\u0652\u0645",
    transliteration: "As-Sawm",
    summary: "Abstaining from food, drink, and marital relations from true dawn (Fajr) until sunset (Maghrib) during the ninth Islamic month of Ramadan, accompanied by sincerity, prayer, charity, and restraint from harmful speech.",
    practicalSteps: [
      "Set the intention in the heart to fast for Allah.",
      "Eat a pre-dawn meal (Suhur) before Fajr enters.",
      "Guard your tongue, patience, and manners throughout the day.",
      "Break the fast (Iftar) at sunset with dates and water if available, then pray Maghrib."
    ],
    examples: [
      "Those who are ill, traveling, elderly, pregnant, or nursing have merciful exemptions detailed in Islamic law.",
      "Ramadan is also the month in which the Quran began to be revealed."
    ],
    evidenceRef: "Quran 2:183\u2013185",
    evidenceArabic: "\u064A\u064E\u0627 \u0623\u064E\u064A\u064F\u0651\u0647\u064E\u0627 \u0627\u0644\u064E\u0651\u0630\u0650\u064A\u0646\u064E \u0622\u0645\u064E\u0646\u064F\u0648\u0627 \u0643\u064F\u062A\u0650\u0628\u064E \u0639\u064E\u0644\u064E\u064A\u0652\u0643\u064F\u0645\u064F \u0627\u0644\u0635\u0650\u0651\u064A\u064E\u0627\u0645\u064F \u0643\u064E\u0645\u064E\u0627 \u0643\u064F\u062A\u0650\u0628\u064E \u0639\u064E\u0644\u064E\u0649 \u0627\u0644\u064E\u0651\u0630\u0650\u064A\u0646\u064E \u0645\u0650\u0646 \u0642\u064E\u0628\u0652\u0644\u0650\u0643\u064F\u0645\u0652 \u0644\u064E\u0639\u064E\u0644\u064E\u0651\u0643\u064F\u0645\u0652 \u062A\u064E\u062A\u064E\u0651\u0642\u064F\u0648\u0646\u064E",
    dinkaReviewNote: "Awaiting native Dinka speaker review for clear phrasing of dawn, sunset, and exemption rules.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "What is the main spiritual purpose of fasting stated in Quran 2:183?",
      options: [
        "To attain Taqwa (God-consciousness)",
        "To avoid speaking to family",
        "To travel long distances"
      ],
      correctIndex: 0,
      explanation: 'Allah states in Surah Al-Baqarah 2:183: "...so that you may attain Taqwa (God-consciousness)."'
    }
  },
  {
    id: "pillar-hajj",
    number: 5,
    title: "Hajj \u2014 Pilgrimage to Makkah",
    arabicTerm: "\u0627\u0644\u062D\u064E\u062C\u0651",
    transliteration: "Al-Hajj",
    summary: "The pilgrimage to the Sacred House (the Kaaba) in Makkah during the month of Dhul-Hijjah. It is obligatory once in a lifetime for an adult Muslim who is physically and financially able to make the journey safely.",
    practicalSteps: [
      "Prepare with sincere repentance, halal funds, and learning the rites.",
      "Enter the state of Ihram from the designated boundary (Miqat).",
      "Perform Tawaf around the Kaaba, Sa\u2019i between Safa and Marwah, and stand at Arafah on the 9th of Dhul-Hijjah.",
      "Complete the remaining rites of Muzdalifah, Mina, sacrifice, and farewell Tawaf."
    ],
    examples: [
      "A Muslim who cannot afford Hajj or faces severe health barriers is not sinful for not going.",
      "Hajj unites Muslims of every language, nation, and skin color equally before Allah."
    ],
    evidenceRef: "Quran 3:97",
    evidenceArabic: "\u0648\u064E\u0644\u0650\u0644\u064E\u0651\u0647\u0650 \u0639\u064E\u0644\u064E\u0649 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650 \u062D\u0650\u062C\u064F\u0651 \u0627\u0644\u0652\u0628\u064E\u064A\u0652\u062A\u0650 \u0645\u064E\u0646\u0650 \u0627\u0633\u0652\u062A\u064E\u0637\u064E\u0627\u0639\u064E \u0625\u0650\u0644\u064E\u064A\u0652\u0647\u0650 \u0633\u064E\u0628\u0650\u064A\u0644\u064B\u0627",
    dinkaReviewNote: "Awaiting native Dinka speaker review for Hajj ritual terminology and geographical names.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "How many times in a lifetime is Hajj obligatory for those who are able?",
      options: ["Every year", "Once in a lifetime", "Three times"],
      correctIndex: 1,
      explanation: "Hajj is obligatory once in a lifetime for every adult Muslim with the physical and financial means."
    }
  }
];
var SIX_PILLARS_OF_IMAN = [
  {
    id: "iman-allah",
    number: 1,
    title: "Belief in Allah",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u0644\u0647",
    transliteration: "Al-Iman billah",
    summary: "Firm belief that Allah exists, is the sole Creator, Sustainer, and Ruler of the universe, alone deserves worship, and possesses the Most Beautiful Names and Lofty Attributes without likeness to creation.",
    practicalSteps: [
      "Reflect upon the creation of the heavens, earth, life, and mercy as signs of Allah.",
      "Direct all worship\u2014prayer, supplication, hope, fear, and reliance\u2014to Allah alone.",
      "Learn Allah\u2019s Beautiful Names such as Ar-Rahman (The Most Merciful) and Al-Hakim (The All-Wise)."
    ],
    examples: ["Calling directly upon Allah in times of ease and hardship without intermediaries."],
    evidenceRef: "Quran 112:1\u20134; Sahih Muslim 8",
    evidenceArabic: "\u0642\u064F\u0644\u0652 \u0647\u064F\u0648\u064E \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0623\u064E\u062D\u064E\u062F\u064C \u06DD \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0627\u0644\u0635\u064E\u0651\u0645\u064E\u062F\u064F",
    dinkaReviewNote: "Awaiting native Dinka speaker review to accurately distinguish Creator-focused monotheism terms.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Which Surah concisely summarizes pure belief in Allah\u2019s Oneness?",
      options: ["Surah Al-Ikhlas (112)", "Surah Al-Fil (105)", "Surah Quraysh (106)"],
      correctIndex: 0,
      explanation: "Surah Al-Ikhlas affirms that Allah is One, Eternal, neither begets nor was born, and nothing resembles Him."
    }
  },
  {
    id: "iman-angels",
    number: 2,
    title: "Belief in the Angels",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u0645\u0644\u0627\u0626\u0643\u0629",
    transliteration: "Al-Iman bil-Mala\u2019ikah",
    summary: "Belief in the unseen noble beings created by Allah from light who never disobey Him and carry out His commands faithfully\u2014such as Jibril (who conveyed revelation) and Mika\u2019il.",
    practicalSteps: [
      "Affirm what the Quran and authentic Sunnah tell us about angels without inventing details.",
      "Be mindful that honorable angels record human words and deeds."
    ],
    examples: ["Angel Jibril (Gabriel) brought the Quran from Allah to Prophet Muhammad \uFDFA."],
    evidenceRef: "Quran 2:285; Quran 66:6",
    evidenceArabic: "\u0644\u064E\u0651\u0627 \u064A\u064E\u0639\u0652\u0635\u064F\u0648\u0646\u064E \u0627\u0644\u0644\u064E\u0651\u0647\u064E \u0645\u064E\u0627 \u0623\u064E\u0645\u064E\u0631\u064E\u0647\u064F\u0645\u0652 \u0648\u064E\u064A\u064E\u0641\u0652\u0639\u064E\u0644\u064F\u0648\u0646\u064E \u0645\u064E\u0627 \u064A\u064F\u0624\u0652\u0645\u064E\u0631\u064F\u0648\u0646\u064E",
    dinkaReviewNote: "Awaiting native Dinka speaker review for the concept of unseen light-created beings (Mala\u2019ikah).",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Which angel brought Allah\u2019s revelation to the Prophets?",
      options: ["Jibril", "Malik", "Israfil"],
      correctIndex: 0,
      explanation: "Jibril (Gabriel) is entrusted with delivering Allah\u2019s revelation to the Messengers."
    }
  },
  {
    id: "iman-books",
    number: 3,
    title: "Belief in the Revealed Books",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u0643\u062A\u0628",
    transliteration: "Al-Iman bil-Kutub",
    summary: "Belief that Allah sent divine scriptures to guide humanity, including the Tawrah (Torah), Zabur (Psalms), Injil (Gospel), scrolls of Ibrahim, and the final preserved revelation: the Noble Quran.",
    practicalSteps: [
      "Respect the original revelations Allah sent to earlier messengers.",
      "Follow the Quran as the final, preserved Book revealed to Prophet Muhammad \uFDFA."
    ],
    examples: ["The Quran confirms the truth of earlier divine guidance and stands as the final criterion."],
    evidenceRef: "Quran 2:285; Quran 15:9",
    evidenceArabic: "\u0625\u0650\u0646\u064E\u0651\u0627 \u0646\u064E\u062D\u0652\u0646\u064F \u0646\u064E\u0632\u064E\u0651\u0644\u0652\u0646\u064E\u0627 \u0627\u0644\u0630\u0650\u0651\u0643\u0652\u0631\u064E \u0648\u064E\u0625\u0650\u0646\u064E\u0651\u0627 \u0644\u064E\u0647\u064F \u0644\u064E\u062D\u064E\u0627\u0641\u0650\u0638\u064F\u0648\u0646\u064E",
    dinkaReviewNote: "Awaiting native Dinka speaker review for scripture titles and preservation terminology.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Which revealed Book does Allah promise to preserve until the Last Day?",
      options: ["The Quran", "Human commentaries", "Poetry collections"],
      correctIndex: 0,
      explanation: "In Surah Al-Hijr 15:9, Allah guarantees the preservation of the Quran."
    }
  },
  {
    id: "iman-messengers",
    number: 4,
    title: "Belief in the Messengers",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u0631\u0633\u0644",
    transliteration: "Al-Iman bir-Rusul",
    summary: "Belief that Allah chose truthful human messengers to call people to worship Him alone\u2014including Nuh, Ibrahim, Musa, Isa, and the final Messenger, Muhammad \uFDFA. We respect all of them without worshipping any of them.",
    practicalSteps: [
      "Honor all Prophets and Messengers sent by Allah.",
      "Follow the authentic teachings and example of Prophet Muhammad \uFDFA, the Seal of the Prophets."
    ],
    examples: ["Every Messenger taught the same core message: worship Allah alone and live righteously."],
    evidenceRef: "Quran 2:285; Quran 33:40",
    evidenceArabic: "\u0644\u064E\u0627 \u0646\u064F\u0641\u064E\u0631\u0650\u0651\u0642\u064F \u0628\u064E\u064A\u0652\u0646\u064E \u0623\u064E\u062D\u064E\u062F\u064D \u0645\u0650\u0651\u0646 \u0631\u064F\u0651\u0633\u064F\u0644\u0650\u0647\u0650",
    dinkaReviewNote: "Awaiting native Dinka speaker review for Prophet names across local Dinka dialects.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Who is the final Messenger sent by Allah to all humanity?",
      options: ["Prophet Ibrahim", "Prophet Musa", "Prophet Muhammad \uFDFA"],
      correctIndex: 2,
      explanation: "Prophet Muhammad \uFDFA is the Seal of the Prophets (Quran 33:40)."
    }
  },
  {
    id: "iman-last-day",
    number: 5,
    title: "Belief in the Last Day",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u0622\u062E\u0631",
    transliteration: "Al-Iman bil-Yawm al-Akhir",
    summary: "Belief in life after death, the Resurrection, the Day of Judgment, justice for every soul, Paradise (Jannah), and Hellfire (Nar). This belief brings moral responsibility, hope, and patience.",
    practicalSteps: [
      "Prepare for the Hereafter through sincere faith, good deeds, and repentance.",
      "Treat others justly knowing every deed\u2014even the weight of an atom\u2014is known to Allah."
    ],
    examples: ["Surah Az-Zalzalah (99:7\u20138) teaches that every tiny good or harmful deed will be seen."],
    evidenceRef: "Quran 99:7\u20138; Sahih Muslim 8",
    evidenceArabic: "\u0641\u064E\u0645\u064E\u0646 \u064A\u064E\u0639\u0652\u0645\u064E\u0644\u0652 \u0645\u0650\u062B\u0652\u0642\u064E\u0627\u0644\u064E \u0630\u064E\u0631\u064E\u0651\u0629\u064D \u062E\u064E\u064A\u0652\u0631\u064B\u0627 \u064A\u064E\u0631\u064E\u0647\u064F",
    dinkaReviewNote: "Awaiting native Dinka speaker review for expressions concerning accountability and resurrection.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "What effect does belief in the Last Day have on a Muslim\u2019s conduct?",
      options: [
        "It encourages honesty, justice, and doing good deeds",
        "It removes responsibility for actions",
        "It forbids planning for daily life"
      ],
      correctIndex: 0,
      explanation: "Knowing we will stand before Allah cultivates conscience, fairness, and hope in Allah\u2019s mercy."
    }
  },
  {
    id: "iman-qadar",
    number: 6,
    title: "Belief in Divine Decree (Qadar)",
    arabicTerm: "\u0627\u0644\u0625\u064A\u0645\u0627\u0646 \u0628\u0627\u0644\u0642\u062F\u0631 \u062E\u064A\u0631\u0647 \u0648\u0634\u0631\u0647",
    transliteration: "Al-Iman bil-Qadar",
    summary: "Belief that Allah knows all things, wrote all things in the Preserved Tablet, wills what occurs with perfect wisdom, and created all things. At the same time, humans possess real choice and are responsible for their actions.",
    practicalSteps: [
      "Take lawful, wise effort in daily life, then place trust (Tawakkul) in Allah.",
      "Show gratitude during blessings and patience during trials."
    ],
    examples: ["Working hard for honest livelihood while trusting Allah for the outcome."],
    evidenceRef: "Quran 54:49; Sahih Muslim 8",
    evidenceArabic: "\u0625\u0650\u0646\u064E\u0651\u0627 \u0643\u064F\u0644\u064E\u0651 \u0634\u064E\u064A\u0652\u0621\u064D \u062E\u064E\u0644\u064E\u0642\u0652\u0646\u064E\u0627\u0647\u064F \u0628\u0650\u0642\u064E\u062F\u064E\u0631\u064D",
    dinkaReviewNote: "Awaiting native Dinka speaker review to avoid fatalism misunderstandings when translating Qadar.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "How should a Muslim respond when facing a difficult trial while believing in Qadar?",
      options: [
        "Give up all lawful effort",
        "Take positive lawful steps, practice patience, and trust in Allah\u2019s wisdom",
        "Blame the stars or charms"
      ],
      correctIndex: 1,
      explanation: "Belief in Qadar combines responsible effort with patience and trust in Allah."
    }
  }
];
var TAWHEED_TOPICS = [
  {
    id: "tawheed-rububiyyah",
    number: 1,
    title: "Tawheed Ar-Rububiyyah \u2014 Oneness of Lordship",
    arabicTerm: "\u062A\u0648\u062D\u064A\u062F \u0627\u0644\u0631\u0628\u0648\u0628\u064A\u0629",
    transliteration: "Tawheed Ar-Rububiyyah",
    summary: "Affirming that Allah alone is the Creator, Owner, Sustainer, and Controller of the heavens, earth, rain, life, and death. No created being shares in running the universe.",
    practicalSteps: [
      "Recognize Allah\u2019s hand in every blessing\u2014health, harvest, family, and guidance.",
      "Avoid attributing control over destiny to luck, stars, or created spirits."
    ],
    examples: ['Remembering "Alhamdulillah" (All praise belongs to Allah) when receiving good news.'],
    evidenceRef: "Quran 1:2; Quran 39:62",
    evidenceArabic: "\u0627\u0644\u0644\u064E\u0651\u0647\u064F \u062E\u064E\u0627\u0644\u0650\u0642\u064F \u0643\u064F\u0644\u0650\u0651 \u0634\u064E\u064A\u0652\u0621\u064D \u06D6 \u0648\u064E\u0647\u064F\u0648\u064E \u0639\u064E\u0644\u064E\u0649\u0670 \u0643\u064F\u0644\u0650\u0651 \u0634\u064E\u064A\u0652\u0621\u064D \u0648\u064E\u0643\u0650\u064A\u0644\u064C",
    dinkaReviewNote: "Awaiting native Dinka speaker review for precise phrasing of Lordship and Sustainer concepts.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Tawheed Ar-Rububiyyah focuses on:",
      options: [
        "Allah alone being Creator, Sustainer, and Controller of all",
        "Different languages spoken in the world",
        "Architecture of mosques"
      ],
      correctIndex: 0,
      explanation: "Rububiyyah affirms Allah\u2019s sole Lordship in creation, provision, and governance."
    }
  },
  {
    id: "tawheed-uluhiyyah",
    number: 2,
    title: "Tawheed Al-Uluhiyyah \u2014 Oneness of Worship",
    arabicTerm: "\u062A\u0648\u062D\u064A\u062F \u0627\u0644\u0623\u0644\u0648\u0647\u064A\u0629",
    transliteration: "Tawheed Al-Uluhiyyah",
    summary: "Directing every form of worship strictly to Allah alone: Salah, supplication (Dua), sacrifice, vows, seeking ultimate refuge, love, fear, and hope. This is the core message of every Prophet.",
    practicalSteps: [
      "Make Dua directly to Allah without seeking intercession from idols, graves, or amulets.",
      "Purify intentions so deeds are done sincerely for Allah rather than showing off."
    ],
    examples: ['Saying "Iyyaka na\u2019budu wa iyyaka nasta\u2019in" (You alone we worship, and You alone we ask for help) in Al-Fatihah.'],
    evidenceRef: "Quran 1:5; Quran 51:56",
    evidenceArabic: "\u0648\u064E\u0645\u064E\u0627 \u062E\u064E\u0644\u064E\u0642\u0652\u062A\u064F \u0627\u0644\u0652\u062C\u0650\u0646\u064E\u0651 \u0648\u064E\u0627\u0644\u0652\u0625\u0650\u0646\u0633\u064E \u0625\u0650\u0644\u064E\u0651\u0627 \u0644\u0650\u064A\u064E\u0639\u0652\u0628\u064F\u062F\u064F\u0648\u0646\u0650",
    dinkaReviewNote: "Awaiting native Dinka speaker review for unambiguous worship-only vocabulary.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "To whom must all acts of worship such as Dua and Salah be directed?",
      options: ["To Allah alone", "To righteous graves", "To protective amulets"],
      correctIndex: 0,
      explanation: "Tawheed Al-Uluhiyyah requires dedicating all worship strictly to Allah alone."
    }
  },
  {
    id: "tawheed-asma",
    number: 3,
    title: "Tawheed Al-Asma wa-Sifat \u2014 Names and Attributes",
    arabicTerm: "\u062A\u0648\u062D\u064A\u062F \u0627\u0644\u0623\u0633\u0645\u0627\u0621 \u0648\u0627\u0644\u0635\u0641\u0627\u062A",
    transliteration: "Tawheed Al-Asma wa-Sifat",
    summary: "Affirming the Most Beautiful Names and Attributes that Allah has affirmed for Himself in the Quran and that His Messenger \uFDFA affirmed in authentic Sunnah\u2014in a manner befitting Allah\u2019s majesty, without distortion, denial, or likening Him to creation.",
    practicalSteps: [
      "Call upon Allah using His Names such as Ya Rahman (O Most Merciful) and Ya Ghafur (O Oft-Forgiving).",
      'Remember Quran 42:11: "There is nothing like unto Him, and He is the Hearing, the Seeing."'
    ],
    examples: ["Living with hope in Allah\u2019s mercy (Ar-Rahman) and honesty before the All-Knowing (Al-Alim)."],
    evidenceRef: "Quran 7:180; Quran 42:11",
    evidenceArabic: "\u0644\u064E\u064A\u0652\u0633\u064E \u0643\u064E\u0645\u0650\u062B\u0652\u0644\u0650\u0647\u0650 \u0634\u064E\u064A\u0652\u0621\u064C \u06D6 \u0648\u064E\u0647\u064F\u0648\u064E \u0627\u0644\u0633\u064E\u0651\u0645\u0650\u064A\u0639\u064F \u0627\u0644\u0652\u0628\u064E\u0635\u0650\u064A\u0631\u064F",
    dinkaReviewNote: "Awaiting native Dinka speaker review for careful Sunni theological rendering.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "Which principle guides Sunni understanding of Allah\u2019s Names and Attributes?",
      options: [
        "Affirming them as revealed without likening Allah to creation",
        "Inventing new names from imagination",
        "Comparing Allah to physical objects"
      ],
      correctIndex: 0,
      explanation: 'We affirm what Allah and His Messenger affirmed while maintaining "There is nothing like unto Him" (Quran 42:11).'
    }
  },
  {
    id: "tawheed-avoiding-shirk",
    number: 4,
    title: "Avoiding Shirk \u2014 Protecting Pure Faith",
    arabicTerm: "\u0627\u062C\u062A\u0646\u0627\u0628 \u0627\u0644\u0634\u0631\u0643",
    transliteration: "Ijtinab ash-Shirk",
    summary: "Shirk means associating partners with Allah in Lordship, worship, or His unique Names and Attributes. It is the opposite of Tawheed. Islam gently teaches believers to place complete reliance on Allah and avoid idols, amulets, sorcery, or showing off.",
    practicalSteps: [
      "Replace fear of charms or omens with trust in Allah and authentic Quranic supplications (Surahs 112\u2013114).",
      "Whenever someone errs out of ignorance, respond with sincere repentance (Tawbah) and learning.",
      "For sensitive personal questions about past practices, consult a qualified local scholar or Imam."
    ],
    examples: ["Seeking protection by reciting Surah Al-Falaq and Surah An-Nas rather than wearing protective talismans."],
    evidenceRef: "Quran 4:48; Quran 31:13",
    evidenceArabic: "\u0625\u0650\u0646\u064E\u0651 \u0627\u0644\u0634\u0650\u0651\u0631\u0652\u0643\u064E \u0644\u064E\u0638\u064F\u0644\u0652\u0645\u064C \u0639\u064E\u0638\u0650\u064A\u0645\u064C",
    dinkaReviewNote: "Awaiting native Dinka speaker review to communicate this topic with wisdom, clarity, and respect.",
    dinkaReviewStatus: "awaiting_native_review",
    miniQuestion: {
      prompt: "What is the opposite of Tawheed?",
      options: ["Gratitude", "Shirk (associating partners with Allah)", "Patience"],
      correctIndex: 1,
      explanation: "Shirk is associating partners with Allah, whereas Tawheed is worshipping Him alone."
    }
  }
];

// src/data/quranAndHadith.ts
var VERIFIED_VERSES = [
  {
    surahNumber: 1,
    ayahNumber: 1,
    arabicText: "\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u064E\u0651\u0647\u0650 \u0627\u0644\u0631\u064E\u0651\u062D\u0652\u0645\u064E\u0670\u0646\u0650 \u0627\u0644\u0631\u064E\u0651\u062D\u0650\u064A\u0645\u0650",
    englishMeaning: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
    tafsirSummary: "Begins every Surah (except At-Tawbah) and reminds the believer to start every good action seeking Allah\u2019s help and mercy.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Fatihah 1:1",
    dinkaGuideNote: "Awaiting native Dinka speaker review for verified wording of Allah\u2019s names of mercy.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 1,
    ayahNumber: 2,
    arabicText: "\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u064E\u0651\u0647\u0650 \u0631\u064E\u0628\u0650\u0651 \u0627\u0644\u0652\u0639\u064E\u0627\u0644\u064E\u0645\u0650\u064A\u0646\u064E",
    englishMeaning: "[All] praise is [due] to Allah, Lord of the worlds.",
    tafsirSummary: "All gratitude and praise belong solely to Allah, the Creator, Owner, and Sustainer of everything in existence.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Fatihah 1:2",
    dinkaGuideNote: "Awaiting native Dinka speaker review before publication as a verified translation.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 1,
    ayahNumber: 5,
    arabicText: "\u0625\u0650\u064A\u064E\u0651\u0627\u0643\u064E \u0646\u064E\u0639\u0652\u0628\u064F\u062F\u064F \u0648\u064E\u0625\u0650\u064A\u064E\u0651\u0627\u0643\u064E \u0646\u064E\u0633\u0652\u062A\u064E\u0639\u0650\u064A\u0646\u064F",
    englishMeaning: "It is You we worship and You we ask for help.",
    tafsirSummary: "The centerpiece of Surah Al-Fatihah: combining exclusive worship (Tawheed Al-Uluhiyyah) with complete reliance upon Allah.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Fatihah 1:5",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 1,
    ayahNumber: 6,
    arabicText: "\u0627\u0647\u0652\u062F\u0650\u0646\u064E\u0627 \u0627\u0644\u0635\u0650\u0651\u0631\u064E\u0627\u0637\u064E \u0627\u0644\u0652\u0645\u064F\u0633\u0652\u062A\u064E\u0642\u0650\u064A\u0645\u064E",
    englishMeaning: "Guide us to the straight path.",
    tafsirSummary: "The most essential prayer repeated in every rakah of Salah\u2014asking Allah for clear knowledge and steadfastness on truth.",
    tafsirReference: "Tafsir As-Sa\u2019di \u2014 Surah Al-Fatihah 1:6",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 2,
    ayahNumber: 255,
    arabicText: "\u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0644\u064E\u0627 \u0625\u0650\u0644\u064E\u0670\u0647\u064E \u0625\u0650\u0644\u064E\u0651\u0627 \u0647\u064F\u0648\u064E \u0627\u0644\u0652\u062D\u064E\u064A\u064F\u0651 \u0627\u0644\u0652\u0642\u064E\u064A\u064F\u0651\u0648\u0645\u064F \u06DA \u0644\u064E\u0627 \u062A\u064E\u0623\u0652\u062E\u064F\u0630\u064F\u0647\u064F \u0633\u0650\u0646\u064E\u0629\u064C \u0648\u064E\u0644\u064E\u0627 \u0646\u064E\u0648\u0652\u0645\u064C \u06DA \u0644\u064E\u0651\u0647\u064F \u0645\u064E\u0627 \u0641\u0650\u064A \u0627\u0644\u0633\u064E\u0651\u0645\u064E\u0627\u0648\u064E\u0627\u062A\u0650 \u0648\u064E\u0645\u064E\u0627 \u0641\u0650\u064A \u0627\u0644\u0652\u0623\u064E\u0631\u0652\u0636\u0650",
    englishMeaning: "Allah \u2014 there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.",
    tafsirSummary: "Opening of Ayat al-Kursi, affirmed in Sahih Muslim as the greatest verse in the Quran, teaching Allah\u2019s absolute life, sovereignty, and knowledge.",
    tafsirReference: "Sahih Muslim 810; Tafsir Ibn Kathir \u2014 2:255",
    dinkaGuideNote: "Opening excerpt displayed; awaiting full native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 103,
    ayahNumber: 1,
    arabicText: "\u0648\u064E\u0627\u0644\u0652\u0639\u064E\u0635\u0652\u0631\u0650 \u06DD \u0625\u0650\u0646\u064E\u0651 \u0627\u0644\u0652\u0625\u0650\u0646\u0633\u064E\u0627\u0646\u064E \u0644\u064E\u0641\u0650\u064A \u062E\u064F\u0633\u0652\u0631\u064D \u06DD \u0625\u0650\u0644\u064E\u0651\u0627 \u0627\u0644\u064E\u0651\u0630\u0650\u064A\u0646\u064E \u0622\u0645\u064E\u0646\u064F\u0648\u0627 \u0648\u064E\u0639\u064E\u0645\u0650\u0644\u064F\u0648\u0627 \u0627\u0644\u0635\u064E\u0651\u0627\u0644\u0650\u062D\u064E\u0627\u062A\u0650 \u0648\u064E\u062A\u064E\u0648\u064E\u0627\u0635\u064E\u0648\u0652\u0627 \u0628\u0650\u0627\u0644\u0652\u062D\u064E\u0642\u0650\u0651 \u0648\u064E\u062A\u064E\u0648\u064E\u0627\u0635\u064E\u0648\u0652\u0627 \u0628\u0650\u0627\u0644\u0635\u064E\u0651\u0628\u0652\u0631\u0650",
    englishMeaning: "By time, indeed mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.",
    tafsirSummary: "Complete Surah Al-Asr: four essentials for success\u2014faith, good deeds, encouraging truth, and encouraging patience.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Asr (103)",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 108,
    ayahNumber: 1,
    arabicText: "\u0625\u0650\u0646\u064E\u0651\u0627 \u0623\u064E\u0639\u0652\u0637\u064E\u064A\u0652\u0646\u064E\u0627\u0643\u064E \u0627\u0644\u0652\u0643\u064E\u0648\u0652\u062B\u064E\u0631\u064E \u06DD \u0641\u064E\u0635\u064E\u0644\u0650\u0651 \u0644\u0650\u0631\u064E\u0628\u0650\u0651\u0643\u064E \u0648\u064E\u0627\u0646\u0652\u062D\u064E\u0631\u0652 \u06DD \u0625\u0650\u0646\u064E\u0651 \u0634\u064E\u0627\u0646\u0650\u0626\u064E\u0643\u064E \u0647\u064F\u0648\u064E \u0627\u0644\u0652\u0623\u064E\u0628\u0652\u062A\u064E\u0631\u064F",
    englishMeaning: "Indeed, We have granted you, [O Muhammad], al-Kawthar. So pray to your Lord and sacrifice [to Him alone]. Indeed, your enemy is the one cut off.",
    tafsirSummary: "Complete Surah Al-Kawthar: gratitude for Allah\u2019s immense blessings expressed through sincere prayer and sacrifice for Him alone.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Kawthar (108)",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 112,
    ayahNumber: 1,
    arabicText: "\u0642\u064F\u0644\u0652 \u0647\u064F\u0648\u064E \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0623\u064E\u062D\u064E\u062F\u064C \u06DD \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0627\u0644\u0635\u064E\u0651\u0645\u064E\u062F\u064F \u06DD \u0644\u064E\u0645\u0652 \u064A\u064E\u0644\u0650\u062F\u0652 \u0648\u064E\u0644\u064E\u0645\u0652 \u064A\u064F\u0648\u0644\u064E\u062F\u0652 \u06DD \u0648\u064E\u0644\u064E\u0645\u0652 \u064A\u064E\u0643\u064F\u0646 \u0644\u064E\u0651\u0647\u064F \u0643\u064F\u0641\u064F\u0648\u064B\u0627 \u0623\u064E\u062D\u064E\u062F\u064C",
    englishMeaning: 'Say, "He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent."',
    tafsirSummary: "Complete Surah Al-Ikhlas: the purest declaration of Tawheed, affirming Allah\u2019s absolute Oneness and uniqueness.",
    tafsirReference: "Sahih al-Bukhari 5013; Tafsir Ibn Kathir \u2014 Surah Al-Ikhlas (112)",
    dinkaGuideNote: "Awaiting native Dinka speaker review before publication.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 113,
    ayahNumber: 1,
    arabicText: "\u0642\u064F\u0644\u0652 \u0623\u064E\u0639\u064F\u0648\u0630\u064F \u0628\u0650\u0631\u064E\u0628\u0650\u0651 \u0627\u0644\u0652\u0641\u064E\u0644\u064E\u0642\u0650 \u06DD \u0645\u0650\u0646 \u0634\u064E\u0631\u0650\u0651 \u0645\u064E\u0627 \u062E\u064E\u0644\u064E\u0642\u064E \u06DD \u0648\u064E\u0645\u0650\u0646 \u0634\u064E\u0631\u0650\u0651 \u063A\u064E\u0627\u0633\u0650\u0642\u064D \u0625\u0650\u0630\u064E\u0627 \u0648\u064E\u0642\u064E\u0628\u064E \u06DD \u0648\u064E\u0645\u0650\u0646 \u0634\u064E\u0631\u0650\u0651 \u0627\u0644\u0646\u064E\u0651\u0641\u064E\u0651\u0627\u062B\u064E\u0627\u062A\u0650 \u0641\u0650\u064A \u0627\u0644\u0652\u0639\u064F\u0642\u064E\u062F\u0650 \u06DD \u0648\u064E\u0645\u0650\u0646 \u0634\u064E\u0631\u0650\u0651 \u062D\u064E\u0627\u0633\u0650\u062F\u064D \u0625\u0650\u0630\u064E\u0627 \u062D\u064E\u0633\u064E\u062F\u064E",
    englishMeaning: 'Say, "I seek refuge in the Lord of daybreak from the evil of that which He created, and from the evil of darkness when it settles, and from the evil of the blowers in knots, and from the evil of an envier when he envies."',
    tafsirSummary: "Complete Surah Al-Falaq: teaches believers to seek protection from external harms solely in Allah.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah Al-Falaq (113)",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    surahNumber: 114,
    ayahNumber: 1,
    arabicText: "\u0642\u064F\u0644\u0652 \u0623\u064E\u0639\u064F\u0648\u0630\u064F \u0628\u0650\u0631\u064E\u0628\u0650\u0651 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650 \u06DD \u0645\u064E\u0644\u0650\u0643\u0650 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650 \u06DD \u0625\u0650\u0644\u064E\u0670\u0647\u0650 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650 \u06DD \u0645\u0650\u0646 \u0634\u064E\u0631\u0650\u0651 \u0627\u0644\u0652\u0648\u064E\u0633\u0652\u0648\u064E\u0627\u0633\u0650 \u0627\u0644\u0652\u062E\u064E\u0646\u064E\u0651\u0627\u0633\u0650 \u06DD \u0627\u0644\u064E\u0651\u0630\u0650\u064A \u064A\u064F\u0648\u064E\u0633\u0652\u0648\u0650\u0633\u064F \u0641\u0650\u064A \u0635\u064F\u062F\u064F\u0648\u0631\u0650 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650 \u06DD \u0645\u0650\u0646\u064E \u0627\u0644\u0652\u062C\u0650\u0646\u064E\u0651\u0629\u0650 \u0648\u064E\u0627\u0644\u0646\u064E\u0651\u0627\u0633\u0650",
    englishMeaning: 'Say, "I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind \u2014 from among the jinn and mankind."',
    tafsirSummary: "Complete Surah An-Nas: teaches seeking refuge with Allah\u2014Lord, King, and God of humanity\u2014from inner doubts and harmful whispers.",
    tafsirReference: "Tafsir Ibn Kathir \u2014 Surah An-Nas (114)",
    dinkaGuideNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  }
];
var HADITH_LIBRARY = [
  {
    id: "bukhari-1",
    collection: "Sahih al-Bukhari",
    number: "1",
    chapter: "Revelation \u2014 Sincere Intentions",
    arabicText: "\u0625\u0650\u0646\u064E\u0651\u0645\u064E\u0627 \u0627\u0644\u0623\u064E\u0639\u0652\u0645\u064E\u0627\u0644\u064F \u0628\u0650\u0627\u0644\u0646\u0650\u0651\u064A\u064E\u0651\u0627\u062A\u0650\u060C \u0648\u064E\u0625\u0650\u0646\u064E\u0651\u0645\u064E\u0627 \u0644\u0650\u0643\u064F\u0644\u0650\u0651 \u0627\u0645\u0652\u0631\u0650\u0626\u064D \u0645\u064E\u0627 \u0646\u064E\u0648\u064E\u0649",
    englishMeaning: "Actions are judged only by intentions, and every person will have what they intended.",
    grading: "Sahih",
    practicalLessons: [
      "Check your intention before every act of worship or kindness: do it sincerely for Allah.",
      "Good daily habits such as working honestly to support family become rewarded with a sincere intention."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review for the concept of Niyyah (heart intention).",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["sincerity", "intentions", "foundations"]
  },
  {
    id: "bukhari-8",
    collection: "Sahih al-Bukhari",
    number: "8",
    chapter: "Belief \u2014 The Five Pillars",
    arabicText: "\u0628\u064F\u0646\u0650\u064A\u064E \u0627\u0644\u0625\u0650\u0633\u0652\u0644\u0627\u064E\u0645\u064F \u0639\u064E\u0644\u064E\u0649 \u062E\u064E\u0645\u0652\u0633\u064D: \u0634\u064E\u0647\u064E\u0627\u062F\u064E\u0629\u0650 \u0623\u064E\u0646\u0652 \u0644\u0627\u064E \u0625\u0650\u0644\u064E\u0647\u064E \u0625\u0650\u0644\u0627\u064E\u0651 \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0648\u064E\u0623\u064E\u0646\u064E\u0651 \u0645\u064F\u062D\u064E\u0645\u064E\u0651\u062F\u064B\u0627 \u0631\u064E\u0633\u064F\u0648\u0644\u064F \u0627\u0644\u0644\u064E\u0651\u0647\u0650\u060C \u0648\u064E\u0625\u0650\u0642\u064E\u0627\u0645\u0650 \u0627\u0644\u0635\u064E\u0651\u0644\u0627\u064E\u0629\u0650\u060C \u0648\u064E\u0625\u0650\u064A\u062A\u064E\u0627\u0621\u0650 \u0627\u0644\u0632\u064E\u0651\u0643\u064E\u0627\u0629\u0650\u060C \u0648\u064E\u0627\u0644\u0652\u062D\u064E\u062C\u0650\u0651\u060C \u0648\u064E\u0635\u064E\u0648\u0652\u0645\u0650 \u0631\u064E\u0645\u064E\u0636\u064E\u0627\u0646\u064E",
    englishMeaning: "Islam is built upon five pillars: testifying that there is no deity worthy of worship except Allah and that Muhammad is the Messenger of Allah, establishing Salah, paying Zakat, performing Hajj, and fasting Ramadan.",
    grading: "Sahih",
    practicalLessons: [
      "Prioritize learning and practicing these five foundational obligations consistently."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["pillars", "shahada", "salah", "zakat", "sawm", "hajj"]
  },
  {
    id: "muslim-223",
    collection: "Sahih Muslim",
    number: "223",
    chapter: "Purification \u2014 Cleanliness and Faith",
    arabicText: "\u0627\u0644\u0637\u064F\u0651\u0647\u064F\u0648\u0631\u064F \u0634\u064E\u0637\u0652\u0631\u064F \u0627\u0644\u0625\u0650\u064A\u0645\u064E\u0627\u0646\u0650",
    englishMeaning: "Cleanliness (purification) is half of faith.",
    grading: "Sahih",
    practicalLessons: [
      "Maintain both outward physical hygiene (Wudu, clean clothes, environment) and inward purity of heart."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["cleanliness", "wudu", "faith"]
  },
  {
    id: "muslim-2586",
    collection: "Sahih Muslim",
    number: "2586",
    chapter: "Virtue & Manners \u2014 Mutual Mercy",
    arabicText: "\u0645\u064E\u062B\u064E\u0644\u064F \u0627\u0644\u0652\u0645\u064F\u0624\u0652\u0645\u0650\u0646\u0650\u064A\u0646\u064E \u0641\u0650\u064A \u062A\u064E\u0648\u064E\u0627\u062F\u0650\u0651\u0647\u0650\u0645\u0652 \u0648\u064E\u062A\u064E\u0631\u064E\u0627\u062D\u064F\u0645\u0650\u0647\u0650\u0645\u0652 \u0648\u064E\u062A\u064E\u0639\u064E\u0627\u0637\u064F\u0641\u0650\u0647\u0650\u0645\u0652 \u0645\u064E\u062B\u064E\u0644\u064F \u0627\u0644\u0652\u062C\u064E\u0633\u064E\u062F\u0650 \u0625\u0650\u0630\u064E\u0627 \u0627\u0634\u0652\u062A\u064E\u0643\u064E\u0649 \u0645\u0650\u0646\u0652\u0647\u064F \u0639\u064F\u0636\u0652\u0648\u064C \u062A\u064E\u062F\u064E\u0627\u0639\u064E\u0649 \u0644\u064E\u0647\u064F \u0633\u064E\u0627\u0626\u0650\u0631\u064F \u0627\u0644\u0652\u062C\u064E\u0633\u064E\u062F\u0650 \u0628\u0650\u0627\u0644\u0633\u064E\u0651\u0647\u064E\u0631\u0650 \u0648\u064E\u0627\u0644\u0652\u062D\u064F\u0645\u064E\u0651\u0649",
    englishMeaning: "The parable of the believers in their mutual love, mercy, and compassion is that of a single body: when one limb aches, the whole body responds with sleeplessness and fever.",
    grading: "Sahih",
    practicalLessons: [
      "Support neighbors and communities in South Sudan, Sudan, and everywhere with genuine compassion."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["brotherhood", "mercy", "community"]
  },
  {
    id: "abudawud-4941",
    collection: "Sunan Abu Dawud",
    number: "4941",
    chapter: "General Behavior \u2014 Showing Mercy",
    arabicText: "\u0627\u0644\u0631\u064E\u0651\u0627\u062D\u0650\u0645\u064F\u0648\u0646\u064E \u064A\u064E\u0631\u0652\u062D\u064E\u0645\u064F\u0647\u064F\u0645\u064F \u0627\u0644\u0631\u064E\u0651\u062D\u0652\u0645\u064E\u0646\u064F\u060C \u0627\u0631\u0652\u062D\u064E\u0645\u064F\u0648\u0627 \u0645\u064E\u0646\u0652 \u0641\u0650\u064A \u0627\u0644\u0623\u064E\u0631\u0652\u0636\u0650 \u064A\u064E\u0631\u0652\u062D\u064E\u0645\u0652\u0643\u064F\u0645\u0652 \u0645\u064E\u0646\u0652 \u0641\u0650\u064A \u0627\u0644\u0633\u064E\u0651\u0645\u064E\u0627\u0621\u0650",
    englishMeaning: "Those who are merciful will be shown mercy by the Most Merciful. Show mercy to those on earth, and the One in the heavens will show mercy to you.",
    grading: "Sahih",
    practicalLessons: [
      "Practice kindness toward elders, children, neighbors, travelers, and animals."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["mercy", "manners", "character"]
  },
  {
    id: "tirmidhi-1987",
    collection: "Jami' at-Tirmidhi",
    number: "1987",
    chapter: "Righteousness \u2014 Good Character",
    arabicText: "\u0627\u062A\u064E\u0651\u0642\u0650 \u0627\u0644\u0644\u064E\u0651\u0647\u064E \u062D\u064E\u064A\u0652\u062B\u064F\u0645\u064E\u0627 \u0643\u064F\u0646\u0652\u062A\u064E\u060C \u0648\u064E\u0623\u064E\u062A\u0652\u0628\u0650\u0639\u0650 \u0627\u0644\u0633\u064E\u0651\u064A\u0650\u0651\u0626\u064E\u0629\u064E \u0627\u0644\u0652\u062D\u064E\u0633\u064E\u0646\u064E\u0629\u064E \u062A\u064E\u0645\u0652\u062D\u064F\u0647\u064E\u0627\u060C \u0648\u064E\u062E\u064E\u0627\u0644\u0650\u0642\u0650 \u0627\u0644\u0646\u064E\u0651\u0627\u0633\u064E \u0628\u0650\u062E\u064F\u0644\u064F\u0642\u064D \u062D\u064E\u0633\u064E\u0646\u064D",
    englishMeaning: "Be conscious of Allah wherever you are, follow a bad deed with a good deed to erase it, and treat people with good character.",
    grading: "Hasan Sahih",
    practicalLessons: [
      "Maintain awareness of Allah in private and in public.",
      "When you make a mistake, sincerely repent and respond immediately with good deeds."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["taqwa", "character", "repentance"]
  },
  {
    id: "nasai-4995",
    collection: "Sunan an-Nasa'i",
    number: "4995",
    chapter: "Faith & Its Signs \u2014 Peace and Safety",
    arabicText: "\u0627\u0644\u0652\u0645\u064F\u0633\u0652\u0644\u0650\u0645\u064F \u0645\u064E\u0646\u0652 \u0633\u064E\u0644\u0650\u0645\u064E \u0627\u0644\u0652\u0645\u064F\u0633\u0652\u0644\u0650\u0645\u064F\u0648\u0646\u064E \u0645\u0650\u0646\u0652 \u0644\u0650\u0633\u064E\u0627\u0646\u0650\u0647\u0650 \u0648\u064E\u064A\u064E\u062F\u0650\u0647\u0650",
    englishMeaning: "A Muslim is the one from whose tongue and hand people are safe.",
    grading: "Sahih",
    practicalLessons: [
      "Avoid insults, gossip, slander, and physical harm.",
      "Let your speech and actions bring peace and trust to others."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["manners", "peace", "speech"]
  },
  {
    id: "ibnmajah-224",
    collection: "Sunan Ibn Majah",
    number: "224",
    chapter: "Introduction \u2014 Seeking Knowledge",
    arabicText: "\u0637\u064E\u0644\u064E\u0628\u064F \u0627\u0644\u0652\u0639\u0650\u0644\u0652\u0645\u0650 \u0641\u064E\u0631\u0650\u064A\u0636\u064E\u0629\u064C \u0639\u064E\u0644\u064E\u0649 \u0643\u064F\u0644\u0650\u0651 \u0645\u064F\u0633\u0652\u0644\u0650\u0645\u064D",
    englishMeaning: "Seeking beneficial knowledge is an obligation upon every Muslim.",
    grading: "Sahih",
    practicalLessons: [
      "Commit a few steady minutes every day to learning Tawheed, prayer, Quran, and Arabic."
    ],
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review",
    topics: ["knowledge", "learning", "education"]
  }
];

// src/data/seerahAndDaily.ts
var SEERAH_CHAPTERS = [
  {
    id: "seerah-1",
    number: 1,
    period: "570 CE \u2014 Makkah",
    title: "Birth and Childhood",
    arabicTitle: "\u0627\u0644\u0645\u0648\u0644\u062F \u0648\u0627\u0644\u0646\u0634\u0623\u0629",
    summary: "Prophet Muhammad \uFDFA was born in Makkah in the Year of the Elephant into the noble Banu Hashim family of Quraysh. Raised as an orphan after the passing of his father Abdullah and later his mother Aminah, he was cared for by his grandfather Abdul-Muttalib and uncle Abu Talib.",
    keyEvents: [
      "Born in Makkah in Rabi\u2019 al-Awwal, 570 CE.",
      "Early childhood spent with Halimah as-Sa\u2019diyah in the desert.",
      "Raised with dignity and care by his uncle Abu Talib."
    ],
    lessons: ["Allah shows immense care and honor to orphans.", "Modest beginnings never limit a noble purpose."],
    reference: "Ar-Raheeq Al-Makhtum (The Sealed Nectar); Sahih Muslim 2276",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-2",
    number: 2,
    period: "595\u2013609 CE \u2014 Makkah",
    title: "Early Life: As-Sadiq Al-Amin",
    arabicTitle: "\u0627\u0644\u0635\u0627\u062F\u0642 \u0627\u0644\u0623\u0645\u064A\u0646",
    summary: 'Even before prophethood, he was universally respected across Makkah for truthfulness and trustworthiness, earning the title "As-Sadiq Al-Amin" (The Truthful, The Trustworthy). He worked as a shepherd and merchant, and married Sayyidah Khadijah bint Khuwaylid.',
    keyEvents: [
      "Known for keeping trusts and refusing idol worship.",
      "Married Khadijah bint Khuwaylid, a pillar of wisdom and support.",
      "Resolved the Black Stone dispute peacefully using fairness and wisdom."
    ],
    lessons: ["Honesty builds lasting respect across communities.", "Peaceful wisdom resolves heated disputes."],
    reference: "Sirah Ibn Hisham; Sahih al-Bukhari 4953",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-3",
    number: 3,
    period: "610 CE \u2014 Cave of Hira",
    title: "Beginning of Revelation",
    arabicTitle: "\u0628\u062F\u0621 \u0627\u0644\u0648\u062D\u064A",
    summary: 'At age 40, while reflecting in the Cave of Hira, Angel Jibril brought the first verses of Surah Al-Alaq: "Read in the name of your Lord who created." Khadijah comforted him, affirming his mercy, honesty, and care for the weak.',
    keyEvents: [
      "First revelation: Surah Al-Alaq (96:1\u20135).",
      "Reassurance from Khadijah and confirmation by Waraqah ibn Nawfal."
    ],
    lessons: ["Islam begins with knowledge, reading, and awareness of the Creator."],
    reference: "Sahih al-Bukhari 3; Quran 96:1\u20135",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-4",
    number: 4,
    period: "610\u2013621 CE \u2014 Makkah",
    title: "Early Muslims and Patience",
    arabicTitle: "\u0627\u0644\u0633\u0627\u0628\u0642\u0648\u0646 \u0627\u0644\u0623\u0648\u0644\u0648\u0646 \u0648\u0627\u0644\u0635\u0628\u0631",
    summary: "Early believers such as Khadijah, Abu Bakr, Ali, Zayd, and Bilal ibn Rabah accepted Islam despite hardship and persecution. Bilal\u2014an enslaved African man from Abyssinia\u2014became a timeless symbol of human equality in Islam.",
    keyEvents: [
      "Migration of early Muslims to Abyssinia (East Africa) seeking justice under King Negus.",
      "Steadfastness during the three-year boycott in Makkah.",
      "The Night Journey and Ascension (Al-Isra wal-Mi\u2019raj), where the five daily prayers were gifted."
    ],
    lessons: ["Islam honors Africa\u2019s foundational role in protecting early Muslims.", "Equality in Islam rejects racism and oppression."],
    reference: "Sirah Ibn Hisham; Sahih al-Bukhari 3887",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-5",
    number: 5,
    period: "622 CE \u2014 Hijrah",
    title: "Migration to Madinah",
    arabicTitle: "\u0627\u0644\u0647\u062C\u0631\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0645\u0646\u0648\u0631\u0629",
    summary: "Following invitations from the people of Yathrib (Madinah), the Prophet \uFDFA migrated with Abu Bakr as-Siddiq. The Hijrah marks the beginning of the Islamic calendar and a new chapter of brotherhood and civic safety.",
    keyEvents: [
      "Trusting in Allah during the stay in the Cave of Thawr.",
      "Warm welcome by the Ansar (Helpers) in Madinah.",
      "Establishment of the Mosque of Quba and Al-Masjid an-Nabawi."
    ],
    lessons: ["Trust in Allah goes hand in hand with careful planning.", "Welcoming newcomers with generosity defines true brotherhood."],
    reference: "Sahih al-Bukhari 3906; Quran 9:40",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-6",
    number: 6,
    period: "622\u2013624 CE \u2014 Madinah",
    title: "Building Community in Madinah",
    arabicTitle: "\u0628\u0646\u0627\u0621 \u0627\u0644\u0645\u062C\u062A\u0645\u0639 \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629",
    summary: "In Madinah, the Prophet \uFDFA united the Muhajirun and Ansar in brotherhood and established the Charter of Madinah, setting clear standards of justice, mutual defense, and civic dignity among diverse communities.",
    keyEvents: [
      "Bonding of brotherhood (Mu\u2019akhah) between emigrants and hosts.",
      "Drafting of the Charter of Madinah.",
      "Institutionalization of Zakat, Ramadan fasting, and community ethics."
    ],
    lessons: ["Fair laws and shared responsibility protect pluralistic societies."],
    reference: "Sirah Ibn Hisham; Ar-Raheeq Al-Makhtum",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-7",
    number: 7,
    period: "624\u2013630 CE \u2014 Historical Milestones",
    title: "Major Historical Events",
    arabicTitle: "\u0627\u0644\u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0627\u0631\u064A\u062E\u064A\u0629 \u0627\u0644\u0643\u0628\u0631\u0649",
    summary: "Through difficult trials, treaties, and patience, the Prophet \uFDFA prioritized peace whenever possible\u2014such as the Treaty of Hudaybiyyah\u2014leading peacefully to the opening of Makkah, where he forgave those who had wronged him.",
    keyEvents: [
      "Defense of Madinah at Badr, Uhud, and the Trench (Khandaq).",
      "Treaty of Hudaybiyyah, praised in Surah Al-Fath as a clear victory.",
      "Peaceful opening of Makkah (630 CE) with sweeping amnesty."
    ],
    lessons: ["Forgiveness at the moment of strength reflects prophetic nobility."],
    reference: "Quran 48:1; Sahih al-Bukhari 4280",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-8",
    number: 8,
    period: "Lifelong Example",
    title: "His Character and Manners",
    arabicTitle: "\u0623\u062E\u0644\u0627\u0642\u0647 \u0648\u0635\u0641\u0627\u062A\u0647 \uFDFA",
    summary: "Allah praised the Prophet \uFDFA in the Quran as being upon an exalted standard of character (68:4). He smiled warmly, greeted children, helped his household, listened patiently, and never repaid evil with evil.",
    keyEvents: [
      "Humility in food, dress, and daily service at home.",
      "Gentleness with companions, elders, and new learners."
    ],
    lessons: ["True religious learning always refines one\u2019s manners and humility."],
    reference: "Quran 68:4; Sahih al-Bukhari 6033",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-9",
    number: 9,
    period: "Universal Message",
    title: "His Teachings and Mercy",
    arabicTitle: "\u0631\u062D\u0645\u062A\u0647 \u0648\u062A\u0639\u0627\u0644\u064A\u0645\u0647 \uFDFA",
    summary: 'Allah describes him as "a mercy to the worlds" (Quran 21:107). His Farewell Sermon affirmed equality among all races and tribes, dignity of women, sanctity of life and property, and ending unjust exploitation.',
    keyEvents: [
      "Farewell Pilgrimage sermon affirming: no superiority of race or lineage except in Taqwa.",
      "Clear teachings on protecting neighbors, orphans, and the environment."
    ],
    lessons: ["Human dignity is grounded in faith and righteousness, never tribe or status."],
    reference: "Quran 21:107; Sahih Muslim 1218",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "seerah-10",
    number: 10,
    period: "632 CE \u2014 Madinah",
    title: "His Final Days and Legacy",
    arabicTitle: "\u0627\u0644\u0623\u064A\u0627\u0645 \u0627\u0644\u0623\u062E\u064A\u0631\u0629 \u0648\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u062E\u0627\u0644\u062F\u0629",
    summary: "After completing the Farewell Pilgrimage and delivering the message faithfully, Prophet Muhammad \uFDFA returned to Madinah, reminded the community to safeguard Salah and treat those in their care well, and passed away peacefully in 632 CE.",
    keyEvents: [
      "Final reminder: guard Salah and uphold good treatment of family and dependents.",
      "Passed away on 12 Rabi\u2019 al-Awwal, 11 AH, leaving the Quran and Sunnah for humanity."
    ],
    lessons: ["The lasting legacy of the Prophet \uFDFA lives wherever believers practice mercy, Tawheed, and prayer."],
    reference: "Sahih al-Bukhari 4454; Sunan Ibn Majah 2698",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  }
];
var DAILY_LIFE_LESSONS = [
  {
    id: "daily-wudu",
    slug: "wudu",
    title: "How to Perform Wudu (Ablution)",
    arabicTitle: "\u0643\u064A\u0641\u064A\u0629 \u0627\u0644\u0648\u0636\u0648\u0621",
    category: "worship",
    summary: "Wudu is the purifying wash performed with clean water before Salah, touching the Mushaf, and Tawaf. Perform every step calmly and without wasting water.",
    steps: [
      { label: "1. Intention & Bismillah", arabic: "\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u064E\u0651\u0647\u0650", detail: 'Make the intention in your heart to purify yourself for Allah, and say "Bismillah".' },
      { label: "2. Wash Hands", detail: "Wash both hands up to the wrists three times, cleaning between the fingers." },
      { label: "3. Rinse Mouth & Nose", detail: "Rinse your mouth three times and gently draw water into the nostrils and blow out three times." },
      { label: "4. Wash the Face", detail: "Wash the entire face three times from forehead hairline to chin and ear to ear." },
      { label: "5. Wash Both Arms", detail: "Wash the right arm from fingertips including the elbow three times, then the left arm three times." },
      { label: "6. Wipe Head & Ears", detail: "With wet hands, wipe once across the head from front to back and back to front, then wipe inside and behind the ears." },
      { label: "7. Wash Both Feet", detail: "Wash the right foot including the ankle three times, cleaning between the toes; then the left foot." },
      { label: "8. Closing Dua", arabic: "\u0623\u064E\u0634\u0652\u0647\u064E\u062F\u064F \u0623\u064E\u0646\u0652 \u0644\u064E\u0627 \u0625\u0650\u0644\u064E\u0670\u0647\u064E \u0625\u0650\u0644\u064E\u0651\u0627 \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u0648\u064E\u062D\u0652\u062F\u064E\u0647\u064F \u0644\u064E\u0627 \u0634\u064E\u0631\u0650\u064A\u0643\u064E \u0644\u064E\u0647\u064F\u060C \u0648\u064E\u0623\u064E\u0634\u0652\u0647\u064E\u062F\u064F \u0623\u064E\u0646\u064E\u0651 \u0645\u064F\u062D\u064E\u0645\u064E\u0651\u062F\u064B\u0627 \u0639\u064E\u0628\u0652\u062F\u064F\u0647\u064F \u0648\u064E\u0631\u064E\u0633\u064F\u0648\u0644\u064F\u0647\u064F", detail: "Conclude with the Shahada after completing Wudu." }
    ],
    reference: "Quran 5:6; Sahih Muslim 234",
    dinkaReviewNote: "Awaiting native Dinka speaker review for clear everyday water-use instructions.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "daily-salah",
    slug: "salah",
    title: "How to Pray the Five Daily Prayers",
    arabicTitle: "\u0643\u064A\u0641\u064A\u0629 \u0623\u062F\u0627\u0621 \u0627\u0644\u0635\u0644\u0648\u0627\u062A \u0627\u0644\u062E\u0645\u0633",
    category: "worship",
    summary: "Salah combines stillness of heart, Arabic recitation, and humble bodily postures. Learn the structure of each daily prayer steadily.",
    steps: [
      { label: "Fajr (Dawn)", arabic: "\u0627\u0644\u0641\u064E\u062C\u0652\u0631 \u2014 \u0662 \u0631\u0643\u0639\u0627\u062A", detail: "2 obligatory rakahs before sunrise (recited aloud)." },
      { label: "Dhuhr (Midday)", arabic: "\u0627\u0644\u0638\u064F\u0651\u0647\u0652\u0631 \u2014 \u0664 \u0631\u0643\u0639\u0627\u062A", detail: "4 obligatory rakahs after the sun passes its zenith (silent recitation)." },
      { label: "Asr (Afternoon)", arabic: "\u0627\u0644\u0639\u064E\u0635\u0652\u0631 \u2014 \u0664 \u0631\u0643\u0639\u0627\u062A", detail: "4 obligatory rakahs in the mid-afternoon (silent recitation)." },
      { label: "Maghrib (Sunset)", arabic: "\u0627\u0644\u0645\u064E\u063A\u0652\u0631\u0650\u0628 \u2014 \u0663 \u0631\u0643\u0639\u0627\u062A", detail: "3 obligatory rakahs immediately after sunset (first 2 aloud, 3rd silent)." },
      { label: "Isha (Night)", arabic: "\u0627\u0644\u0639\u0650\u0634\u064E\u0627\u0621 \u2014 \u0664 \u0631\u0643\u0639\u0627\u062A", detail: "4 obligatory rakahs after twilight fades (first 2 aloud, last 2 silent)." },
      { label: "Core Rakah Flow", detail: "Takbir (Allahu Akbar) \u2192 Standing & Surah Al-Fatihah \u2192 Bowing (Ruku) \u2192 Rising \u2192 Two Prostrations (Sujud) \u2192 Sitting (Tashahhud) \u2192 Salam." }
    ],
    reference: "Sahih al-Bukhari 757; Sahih Muslim 397",
    dinkaReviewNote: "Awaiting native Dinka speaker review for posture names and prayer times.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "daily-cleanliness",
    slug: "cleanliness",
    title: "Cleanliness and Personal Hygiene",
    arabicTitle: "\u0627\u0644\u0646\u0638\u0627\u0641\u0629 \u0648\u0627\u0644\u0637\u0647\u0627\u0631\u0629",
    category: "worship",
    summary: "Islam encourages cleanliness of body, clothing, teeth, home, water sources, and heart\u2014echoing the Hadith that purification is half of faith.",
    steps: [
      { label: "Daily Grooming", detail: "Regular bathing (Ghusl when required), trimming nails, cleaning teeth (Siwak/brush), and wearing clean clothes." },
      { label: "Protecting Water & Environment", detail: "Avoid wasting water even near a flowing river, and keep communal pathways clean." }
    ],
    reference: "Sahih Muslim 223; Sunan Ibn Majah 425",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "daily-manners",
    slug: "manners",
    title: "Islamic Manners & Speech",
    arabicTitle: "\u0627\u0644\u0623\u062E\u0644\u0627\u0642 \u0648\u0627\u0644\u0622\u062F\u0627\u0628 \u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A\u0629",
    category: "manners",
    summary: 'Greeting with peace ("As-salamu alaykum"), honoring elders, speaking gently, keeping promises, and avoiding gossip build trustworthy communities.',
    steps: [
      { label: "Greeting with Peace", arabic: "\u0627\u0644\u0633\u064E\u0651\u0644\u064E\u0627\u0645\u064F \u0639\u064E\u0644\u064E\u064A\u0652\u0643\u064F\u0645\u0652 \u0648\u064E\u0631\u064E\u062D\u0652\u0645\u064E\u0629\u064F \u0627\u0644\u0644\u064E\u0651\u0647\u0650", detail: "Greet others wishing peace, mercy, and blessings." },
      { label: "Truthfulness & Respect", detail: "Speak truthfully, keep appointments, and avoid backbiting or mocking others." },
      { label: "Gratitude", arabic: "\u062C\u064E\u0632\u064E\u0627\u0643\u064E \u0627\u0644\u0644\u064E\u0651\u0647\u064F \u062E\u064E\u064A\u0652\u0631\u064B\u0627", detail: 'Thank people sincerely by praying "May Allah reward you with goodness."' }
    ],
    reference: "Quran 49:11\u201312; Sahih al-Bukhari 6018",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "daily-family",
    slug: "family",
    title: "Family & Social Responsibilities",
    arabicTitle: "\u0627\u0644\u0623\u0633\u0631\u0629 \u0648\u0627\u0644\u0645\u0633\u0624\u0648\u0644\u064A\u0629 \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629",
    category: "family",
    summary: "Islam places deep emphasis on honoring parents, kindness to spouses, caring for children, maintaining kinship ties, and helping neighbors regardless of background.",
    steps: [
      { label: "Honoring Parents", detail: "Speak kindly and patiently to parents and support them in old age (Quran 17:23)." },
      { label: "Kindness to Neighbors", detail: "Share food, check on the sick, and ensure neighbors feel safe and respected." }
    ],
    reference: "Quran 17:23\u201324; Sahih al-Bukhari 5984",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  },
  {
    id: "daily-halal",
    slug: "halal-haram",
    title: "Halal and Haram Basics",
    arabicTitle: "\u0623\u0633\u0627\u0633\u064A\u0627\u062A \u0627\u0644\u062D\u0644\u0627\u0644 \u0648\u0627\u0644\u062D\u0631\u0627\u0645",
    category: "ethics",
    summary: "Allah made wholesome, beneficial things Halal (permissible) and restricted harmful things as Haram (prohibited) to protect faith, life, mind, family, and property.",
    steps: [
      { label: "Core Principle", detail: "In worldly food, clothing, and trade, the default is permissibility unless clearly prohibited in Quran or authentic Sunnah." },
      { label: "Examples of Haram to Avoid", detail: "Intoxicants, pork, theft, dishonesty, interest-based exploitation (Riba), and harming innocent people." },
      { label: "When Unsure", detail: "For complex real-life financial or legal cases, consult a qualified Mufti or trusted scholar." }
    ],
    reference: "Quran 2:168; Quran 5:90; Sahih al-Bukhari 52",
    dinkaReviewNote: "Awaiting native Dinka speaker review.",
    dinkaReviewStatus: "awaiting_native_review"
  }
];

// src/data/arabicAndQuiz.ts
var ARABIC_VOCAB = [
  { id: "v-bismillah", category: "expression", arabic: "\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u064E\u0651\u0647\u0650", transliteration: "Bismillah", english: "In the name of Allah (said before starting good actions)", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-alhamdulillah", category: "expression", arabic: "\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u064E\u0651\u0647\u0650", transliteration: "Alhamdulillah", english: "All praise and thanks belong to Allah", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-salam", category: "expression", arabic: "\u0627\u0644\u0633\u064E\u0651\u0644\u064E\u0627\u0645\u064F \u0639\u064E\u0644\u064E\u064A\u0652\u0643\u064F\u0645\u0652", transliteration: "As-salamu alaykum", english: "Peace be upon you", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-waalaykum", category: "expression", arabic: "\u0648\u064E\u0639\u064E\u0644\u064E\u064A\u0652\u0643\u064F\u0645\u064F \u0627\u0644\u0633\u064E\u0651\u0644\u064E\u0627\u0645\u064F", transliteration: "Wa alaykum as-salam", english: "And upon you be peace", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-inshaallah", category: "expression", arabic: "\u0625\u0650\u0646\u0652 \u0634\u064E\u0627\u0621\u064E \u0627\u0644\u0644\u064E\u0651\u0647\u064F", transliteration: "In sha Allah", english: "If Allah wills", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-tawheed", category: "islamic", arabic: "\u062A\u064E\u0648\u0652\u062D\u0650\u064A\u062F", transliteration: "Tawheed", english: "Oneness of Allah in Lordship, worship, and Names", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-dua", category: "islamic", arabic: "\u062F\u064F\u0639\u064E\u0627\u0621", transliteration: "Dua", english: "Direct supplication / prayer calling upon Allah", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-masjid", category: "islamic", arabic: "\u0645\u064E\u0633\u0652\u062C\u0650\u062F", transliteration: "Masjid", english: "Mosque \u2014 place of prostration and prayer", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-kitab", category: "daily", arabic: "\u0643\u0650\u062A\u064E\u0627\u0628", transliteration: "Kitab", english: "Book", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-ma", category: "daily", arabic: "\u0645\u064E\u0627\u0621", transliteration: "Ma\u2019", english: "Water", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-umm", category: "daily", arabic: "\u0623\u064F\u0645\u0651 / \u0623\u064E\u0628", transliteration: "Umm / Ab", english: "Mother / Father", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" },
  { id: "v-ilm", category: "islamic", arabic: "\u0639\u0650\u0644\u0652\u0645", transliteration: "Ilm", english: "Beneficial knowledge", dinkaNote: "Awaiting native Dinka speaker review.", dinkaReviewStatus: "awaiting_native_review" }
];

// src/data/knowledgeBase.ts
function buildKnowledgeBase() {
  const docs = [];
  for (const item of FIVE_PILLARS) {
    docs.push({
      id: item.id,
      sourceType: "pillar",
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Steps: ${item.practicalSteps.join(" ")} Examples: ${item.examples.join(" ")}`,
      keywords: [item.title.toLowerCase(), item.transliteration.toLowerCase(), "pillar", "islam", "five pillars", ...item.id.split("-")],
      dinkaReviewStatus: item.dinkaReviewStatus
    });
  }
  for (const item of SIX_PILLARS_OF_IMAN) {
    docs.push({
      id: item.id,
      sourceType: "iman",
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Steps: ${item.practicalSteps.join(" ")}`,
      keywords: [item.title.toLowerCase(), item.transliteration.toLowerCase(), "iman", "belief", "faith", "six pillars", ...item.id.split("-")],
      dinkaReviewStatus: item.dinkaReviewStatus
    });
  }
  for (const item of TAWHEED_TOPICS) {
    docs.push({
      id: item.id,
      sourceType: "tawheed",
      title: item.title,
      reference: item.evidenceRef,
      arabicText: item.evidenceArabic,
      content: `${item.summary} Practice: ${item.practicalSteps.join(" ")}`,
      keywords: ["tawheed", "aqeedah", "shirk", "monotheism", "allah", "worship", item.transliteration.toLowerCase(), ...item.id.split("-")],
      dinkaReviewStatus: item.dinkaReviewStatus
    });
  }
  for (const v of VERIFIED_VERSES) {
    docs.push({
      id: `quran-${v.surahNumber}-${v.ayahNumber}`,
      sourceType: "quran",
      title: `Quran ${v.surahNumber}:${v.ayahNumber}`,
      reference: v.tafsirReference,
      arabicText: v.arabicText,
      content: `English meaning: ${v.englishMeaning} Tafsir summary: ${v.tafsirSummary}`,
      keywords: ["quran", "surah", "ayah", "tafsir", `${v.surahNumber}:${v.ayahNumber}`, String(v.surahNumber), v.englishMeaning.toLowerCase().slice(0, 60)],
      dinkaReviewStatus: v.dinkaReviewStatus
    });
  }
  for (const h of HADITH_LIBRARY) {
    docs.push({
      id: h.id,
      sourceType: "hadith",
      title: `${h.collection} #${h.number} \u2014 ${h.chapter}`,
      reference: `${h.collection} ${h.number} (${h.grading})`,
      arabicText: h.arabicText,
      content: `${h.englishMeaning} Lessons: ${h.practicalLessons.join(" ")}`,
      keywords: ["hadith", "sunnah", h.collection.toLowerCase(), h.chapter.toLowerCase(), ...h.topics],
      dinkaReviewStatus: h.dinkaReviewStatus
    });
  }
  for (const ch of SEERAH_CHAPTERS) {
    docs.push({
      id: ch.id,
      sourceType: "seerah",
      title: `Seerah Chapter ${ch.number}: ${ch.title}`,
      reference: ch.reference,
      content: `${ch.summary} Events: ${ch.keyEvents.join(" ")} Lessons: ${ch.lessons.join(" ")}`,
      keywords: ["seerah", "prophet", "muhammad", "makkah", "madinah", "hijrah", "life", ch.title.toLowerCase()],
      dinkaReviewStatus: ch.dinkaReviewStatus
    });
  }
  for (const d of DAILY_LIFE_LESSONS) {
    docs.push({
      id: d.id,
      sourceType: "daily",
      title: d.title,
      reference: d.reference,
      content: `${d.summary} Steps: ${d.steps.map((s) => `${s.label}: ${s.detail}`).join(" ")}`,
      keywords: ["daily", "life", "worship", d.slug, d.category, d.title.toLowerCase(), ...d.slug.split("-")],
      dinkaReviewStatus: d.dinkaReviewStatus
    });
  }
  for (const v of ARABIC_VOCAB) {
    docs.push({
      id: v.id,
      sourceType: "arabic",
      title: `Arabic Term: ${v.transliteration} (${v.arabic})`,
      reference: "Arabic Through Dinka Curriculum",
      arabicText: v.arabic,
      content: `${v.transliteration} means: ${v.english}. Category: ${v.category}.`,
      keywords: ["arabic", "word", "meaning", "language", v.transliteration.toLowerCase(), v.category],
      dinkaReviewStatus: v.dinkaReviewStatus
    });
  }
  return docs;
}
var APPROVED_KNOWLEDGE_BASE = buildKnowledgeBase();

// src/utils/rag.ts
var STOP_WORDS = /* @__PURE__ */ new Set([
  "the",
  "is",
  "in",
  "to",
  "of",
  "a",
  "an",
  "and",
  "or",
  "for",
  "on",
  "with",
  "how",
  "do",
  "i",
  "what",
  "why",
  "where",
  "when",
  "who",
  "can",
  "about",
  "me",
  "my",
  "please",
  "tell",
  "explain",
  "are",
  "it",
  "that",
  "this",
  "be",
  "from",
  "at",
  "by",
  "as",
  "into",
  "like",
  "does",
  "should",
  "would"
]);
function tokenizeQuery(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).map((t) => t.trim()).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}
function retrieveKnowledgeDocs(query, docs, topK = 4) {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return docs.slice(0, topK);
  }
  const scored = docs.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const refLower = doc.reference.toLowerCase();
    const keywordsLower = doc.keywords.map((k) => k.toLowerCase());
    let score = 0;
    for (const token of tokens) {
      if (keywordsLower.some((kw) => kw === token)) score += 6;
      else if (keywordsLower.some((kw) => kw.includes(token))) score += 3;
      if (titleLower.includes(token)) score += 5;
      if (refLower.includes(token)) score += 3;
      if (contentLower.includes(token)) score += 1.5;
    }
    const qLower = query.toLowerCase().trim();
    if (qLower.length >= 4 && (titleLower.includes(qLower) || contentLower.includes(qLower))) {
      score += 4;
    }
    return { doc, score };
  });
  const relevant = scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, topK).map((item) => item.doc);
  return relevant;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));
var apiLimiter = rateLimit({
  windowMs: 60 * 1e3,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a minute and try again." }
});
var GEMINI_MODEL = "gemini-helium";
function getGeminiClient() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
function getDefaultProvider() {
  const configured = (process.env.AI_PROVIDER || "").toLowerCase();
  if (configured === "openai" && process.env.OPENAI_API_KEY?.trim()) {
    return "openai";
  }
  if (!process.env.GEMINI_API_KEY?.trim() && process.env.OPENAI_API_KEY?.trim()) {
    return "openai";
  }
  return "gemini";
}
var ChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2e3),
  dialect: z.string().trim().min(1).max(60).default("padang"),
  provider: z.enum(["gemini", "openai"]).optional(),
  history: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().max(4e3)
    })
  ).max(12).optional()
});
function buildSystemInstruction(dialect, ragContext) {
  return [
    'You are the educational Islamic assistant for DINKA ISLAM AI ("Islamic Knowledge in the Dinka Language").',
    `The learner selected the "${dialect}" Dinka dialect.`,
    "",
    "CRITICAL RELIGIOUS & LINGUISTIC ACCURACY RULES:",
    "1. Base all answers strictly on the Quran, authentic Sunnah, and established Sunni scholarship.",
    "2. Cite exact references provided in the Approved Knowledge Context whenever available (Surah:Ayah, Hadith collection + number).",
    "3. NEVER invent Quranic verses, Hadith narrations, scholar quotes, or fabricated religious rulings.",
    "4. Clearly distinguish original Arabic Quran/Hadith text from English meanings and educational explanations.",
    '5. IMPORTANT FOR DINKA: Do NOT pretend AI-generated Dinka translations are verified religious translations. Whenever offering Dinka phrasing or key words, explicitly label them "[Draft \u2014 awaiting native Dinka speaker review]" and keep the explanation clear, simple, and beginner-friendly (mixing plain English with short Arabic terms and clearly labeled Dinka notes only where appropriate).',
    "6. Distinguish established consensus from areas of scholarly difference.",
    "7. If a question requires a qualified Mufti or personal fatwa (divorce, inheritance, complex finance, medical exemptions), politely recommend consulting a qualified Islamic scholar or local Imam.",
    "8. If reliable information is not available in the context or established knowledge, state so openly.",
    "9. Communicate with warmth, humility, and respect for beginners and new Muslims.",
    "",
    "APPROVED KNOWLEDGE CONTEXT (Retrieved via RAG):",
    ragContext || "No direct database match found; rely strictly on universally established Sunni fundamentals and state when a scholar should be consulted."
  ].join("\n");
}
app.get("/api/providers", (_req, res) => {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  res.json({
    defaultProvider: getDefaultProvider(),
    providers: {
      gemini: {
        configured: Boolean(geminiKey),
        model: GEMINI_MODEL,
        label: "Google Gemini (Server-side)"
      },
      openai: {
        configured: Boolean(openaiKey),
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        label: "OpenAI API (Server-side)"
      }
    },
    voiceStatus: {
      dinkaSttAvailable: false,
      dinkaTtsAvailable: false,
      note: "Text-based learning is active. Dinka speech-to-text and text-to-speech require a verified compatible voice provider and are prepared in the architecture for future integration."
    }
  });
});
app.get("/api/knowledge/search", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.slice(0, 200) : "";
  const docs = retrieveKnowledgeDocs(q, APPROVED_KNOWLEDGE_BASE, 6);
  res.json({ results: docs });
});
app.post("/api/chat", apiLimiter, async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter a valid question (1\u20132000 characters)." });
    return;
  }
  const { message, dialect, history = [] } = parsed.data;
  const requestedProvider = parsed.data.provider ?? getDefaultProvider();
  const retrievedDocs = retrieveKnowledgeDocs(message, APPROVED_KNOWLEDGE_BASE, 4);
  const citations = retrievedDocs.map((doc) => ({
    title: doc.title,
    reference: doc.reference,
    sourceType: doc.sourceType,
    arabicText: doc.arabicText,
    dinkaReviewStatus: doc.dinkaReviewStatus
  }));
  const ragContext = retrievedDocs.map(
    (doc, idx) => `[Source ${idx + 1}] ${doc.title} | Ref: ${doc.reference}${doc.arabicText ? ` | Arabic: ${doc.arabicText}` : ""} | Content: ${doc.content}`
  ).join("\n\n");
  const systemInstruction = buildSystemInstruction(dialect, ragContext);
  const historyText = history.slice(-8).map((h) => `${h.role === "user" ? "Learner" : "Assistant"}: ${h.content}`).join("\n\n");
  const composedInput = historyText ? `Previous conversation:
${historyText}

Learner's new question:
${message}` : message;
  if (requestedProvider === "openai") {
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    if (!openaiKey) {
      res.status(503).json({
        error: "OpenAI is selected, but OPENAI_API_KEY is not configured in the server environment yet. Set OPENAI_API_KEY in your server Secrets / environment variables, or switch the provider selector to Gemini.",
        provider: "openai",
        citations
      });
      return;
    }
    const openaiModel = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: openaiModel,
          messages: [
            { role: "system", content: systemInstruction },
            ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: message }
          ]
        })
      });
      if (!response.ok) {
        const errBody = await response.text();
        console.error("OpenAI upstream error:", response.status, errBody.slice(0, 300));
        res.status(response.status === 401 ? 502 : response.status).json({
          error: response.status === 401 ? "OpenAI rejected the configured server API key. Please check OPENAI_API_KEY in your server Secrets." : `OpenAI API returned an error (${response.status}). Please try again or switch to Gemini.`,
          provider: "openai",
          citations
        });
        return;
      }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        res.status(502).json({
          error: "OpenAI returned an empty response. Please try rephrasing your question.",
          provider: "openai",
          citations
        });
        return;
      }
      res.json({
        reply,
        provider: "openai",
        model: openaiModel,
        citations
      });
      return;
    } catch (err) {
      console.error("OpenAI request failed:", err);
      res.status(502).json({
        error: "Unable to reach OpenAI right now. Please try again shortly.",
        provider: "openai",
        citations
      });
      return;
    }
  }
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "GEMINI_API_KEY is not configured in the server environment. Please configure GEMINI_API_KEY in Settings > Secrets.",
      provider: "gemini",
      citations
    });
    return;
  }
  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: composedInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "low" },
      store: false
    });
    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: "The AI model returned an empty response. Please try asking again.",
        provider: "gemini",
        citations
      });
      return;
    }
    res.json({
      reply,
      provider: "gemini",
      model: GEMINI_MODEL,
      citations
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Gemini interaction error:", msg);
    const isKeyError = msg.includes("API_KEY") || msg.includes("PERMISSION_DENIED") || msg.includes("403");
    res.status(isKeyError ? 502 : 500).json({
      error: isKeyError ? "The Gemini server API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets." : "The Islamic AI assistant encountered a temporary error. Please review the retrieved verified sources below or try again.",
      provider: "gemini",
      citations
    });
  }
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  const port = Number(process.env.PORT || 3e3);
  app.listen(port, "0.0.0.0", () => {
    console.log(`DINKA ISLAM AI server running on http://localhost:${port}`);
  });
}
void startServer();
