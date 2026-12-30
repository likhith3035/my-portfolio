import AssistantLauncher from './AssistantLauncher';
import CloneAvatar from './CloneAvatar';
import { tourReply, tourStart } from '../utils/assistantTour';
import ChatOptions, { MessageTools } from './ChatOptions';
import { FiMoreHorizontal } from 'react-icons/fi';
import { checkQuestion, publicLink, checkedOutput } from '../utils/chatPolicy';
import {
  detectDirectAgentAction,
  describeAgentAction,
  validateAgentAction,
  findMentionedProjects,
  PROJECT_LABELS,
} from '../utils/chatActions';
import { GuideContext, projectIds, sharedIds, byId } from '../data/guide';
import { MAX_EXCHANGES, restoreChat, tidyReply } from '../utils/chatHistory';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './assistant.css';
import ChatExplore, { AnswerEvidence } from './ChatExplore';
import { portfolioReply } from '../utils/portfolioEvidence';
import { FiMaximize2, FiMinimize2, FiEdit2, FiRefreshCw, FiSquare } from 'react-icons/fi';
import { FiArrowUp, FiArrowUpRight, FiBriefcase, FiCode, FiFileText, FiGrid, FiMail, FiShuffle, FiSmartphone, FiAward, FiBookOpen, FiShoppingCart, FiCpu, FiMapPin, FiX, FiMic, FiMicOff, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { FaFileAlt, FaEnvelope, FaCopy, FaCheck, FaArrowDown } from 'react-icons/fa';

const MAX_INPUT_LEN = 400;
const COOLDOWN_MS = 2000;

/* ─── Verified Local Knowledge Base (Local-First) ─────────────────────── */
const KB = [
  {
    id: 'auramusic',
    phrases: ['aura music', 'listen together', 'usb dac', 'lines of code', 'how many lines'],
    keywords: ['auramusic', 'aura', 'music', 'dj', 'kotlin', 'compose', 'media3', 'exoplayer', 'apk', 'player', 'lyrics', 'loc', 'android', 'mobile'],
    weight: 4,
    answers: ["With AuraMusic, friends can join a room and hear the same part of a song at the same time. Likhith built the sync service with Go and WebSockets. The player also includes a two-deck DJ console and has passed 150 downloads."],
    moreDetails:
      "AuraMusic v3.5.0 deep dive:\n• Codebase breakdown: 311,708 Kotlin, 45,201 XML, 14,906 C/C++ native audio & DSP, 6,125 Go backend, and 6,640 JS/MJS web & TV lines.\n• Architecture: Jetpack Compose / Compose Multiplatform, Media3 / ExoPlayer, custom Go WebSocket server for synced Listen Together rooms & Voice Notes.\n• Extras: Hands-free voice commands, parametric EQ, liquid glass UI, full Telugu (తెలుగు) localization.\nDownload / Portal: https://auramusic-web-psi.vercel.app/",
    followUps: [
      { label: 'OwnDocs', q: 'Tell me about OwnDocs' },
      { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
      { label: 'All Projects', q: 'What has Likhith built?' },
    ],
  },
  {
    id: 'owndocs',
    phrases: ['own docs', 'owndocs by likhith', 'owndocs by kami likhith', 'owndocs by likki', 'pdf compressor', 'passport photo', 'word studio', 'document scanner'],
    keywords: ['owndocs', 'scanner', 'camscanner', 'pdf', 'docx', 'passport', 'compress', 'exact', 'whatsapp', 'telugu', 'ooxml', 'camerax', 'mlkit'],
    weight: 4,
    answers: ["OwnDocs lets you scan, compress and edit documents offline on Android. One useful detail is its PDF compressor. You can give it the file size a form requires and keep the document on your phone."],
    moreDetails:
      "OwnDocs v1.0.0 deep dive:\n• Signed ABI-split APKs: arm64-v8a (19.98 MB), armeabi-v7a (16.58 MB), x86_64 (21.11 MB), universal (48.93 MB) with SHA-256 checksums.\n• Engine: Google ML Kit Document Scanner + CameraX guides, bundled offline ML Kit Selfie Segmentation for passport cutout, custom OOXML .docx reader/writer (zero Apache POI bloat), and PDFBox-Android.\n• Extras: visual 2-col PDF page picker, direct PDF signer, Biometric Vault, AES-256 PDF lock, permanent ID redaction, inline fuzzy/voice EN+TE search, and bundled Noto Sans Telugu PDF font.\nDownload: https://owndocsbylikhith.vercel.app/",
    followUps: [
      { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
      { label: 'OwnDocs vs AuraMusic', q: 'Compare OwnDocs and AuraMusic' },
      { label: 'All Projects', q: 'What has Likhith built?' },
    ],
  },
  {
    id: 'svcare',
    phrases: ['sv care', 'blood test', 'home sample', 'pathology lab'],
    keywords: ['svcare', 'diagnostics', 'lab', 'laboratory', 'pathology', 'clinic', 'health'],
    weight: 4,
    answers: ["Likhith built SV Care Diagnostics for a lab in Srikalahasti. Patients can browse tests and arrange home sample collection in either Telugu or English."],
    moreDetails:
      "SV Care Diagnostics details:\n• Built with Next.js 14 for a real ISO 9001:2015 certified clinical pathology lab in Srikalahasti.\n• Includes searchable diagnostic tests, automated home sample collection booking, WhatsApp API prescription photo quoting, and full English/Telugu accessibility.\nLive: https://svcarehealthdiagnostics.vercel.app/",
    followUps: [
      { label: 'CampusIQ', q: 'Tell me about CampusIQ' },
      { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
    ],
  },
  {
    id: 'campusiq',
    phrases: ['campus iq', 'smart campus', 'student success', 'k means'],
    keywords: ['campusiq', 'kpmg', 'learnova', 'analytics', 'kmeans', 'xai', 'shap'],
    weight: 4,
    answers: [
      "CampusIQ is an AI student analytics & success platform built for the KPMG in India Hackathon by Team LEARNOVA (NBKRIST). It uses non-linear Student Success Scoring (S³), K-Means (k=4) clustering, SHAP explainability, and automated WhatsApp mentor alerts.\nLive: https://learnonva.vercel.app/\nRepo: https://github.com/likhith3035/smart-campus",
    ],
    moreDetails:
      "CampusIQ details:\n• Built by Team LEARNOVA (NBKRIST) for the KPMG in India Hackathon using Next.js 14 + scikit-learn.\n• Combines composite Student Success Scoring (S³), unsupervised K-Means (k=4) cohort clustering, Explainable AI (SHAP waterfall charts), and closed-loop WhatsApp mentor interventions.\nLive: https://learnonva.vercel.app/",
    followUps: [
      { label: 'StudentHub', q: 'Tell me about StudentHub' },
      { label: 'Hackathons', q: 'Tell me about your hackathon achievements' },
    ],
  },
  {
    id: 'studenthub',
    phrases: ['student hub', 'hackprix season 3'],
    keywords: ['studenthub', 'hackprix', 'gensync'],
    weight: 4,
    answers: [
      "StudentHub is an all-in-one campus collaboration PWA with notes sharing, internship tracker, and Sarvam AI voice assistant — built in 36 hours at HackPrix Season 3 (National Finalist).\nLive: https://gensync-78.vercel.app/",
    ],
    moreDetails:
      "StudentHub details:\n• Stack: PWA backed by Supabase (PostgreSQL & Realtime) + Sarvam AI voice assistant.\n• Features: notes sharing, internship pipeline tracker, project collaborations, built in a 36-hour national sprint at HackPrix Season 3 (Lords Institute).\nLive: https://gensync-78.vercel.app/",
    followUps: [
      { label: 'Hackathons', q: 'Tell me about your hackathon achievements' },
      { label: 'Incog Talkk', q: 'Tell me about Incog Talkk' },
    ],
  },
  {
    id: 'securevault',
    phrases: ['secure vault', 'folder encryption'],
    keywords: ['vault', 'encrypt', 'encryption', 'aes', 'aes256', 'obfuscation'],
    weight: 4,
    answers: [
      "Secure Vault is a desktop folder encryption suite using AES-256-CBC with randomized filename obfuscation and Gmail API OTP verification.\nRepo: https://github.com/likhith3035/secure-vault-folder-encryption",
    ],
    moreDetails:
      "Secure Vault details:\n• Encrypts entire local folders using AES-256-CBC symmetric cryptography.\n• Adds randomized filename obfuscation so sensitive directory contents stay hidden.\n• Sends verification keys/OTP securely via Gmail API.\nRepo: https://github.com/likhith3035/secure-vault-folder-encryption",
    followUps: [
      { label: 'Cybersecurity', q: 'Tell me about your cybersecurity experience' },
      { label: 'All Projects', q: 'What has Likhith built?' },
    ],
  },
  {
    id: 'incogtalkk',
    phrases: ['incog talkk', 'live talk'],
    keywords: ['incog', 'talkk', 'incogtalkk', 'livetalk', 'webrtc', 'p2p', 'anonymous'],
    weight: 4,
    answers: [
      "Incog Talkk is an anonymous real-time WebRTC P2P chat platform with a lightweight mobile-first UI.\nLive: https://incogtalkk.netlify.app/\nRepo: https://github.com/likhith3035/livetalkbylikki",
    ],
    moreDetails:
      "Incog Talkk details:\n• Peer-to-peer real-time messaging powered by WebRTC.\n• Anonymous, no-account flow with a lightweight mobile-first interface built in HTML, CSS & JS.\nLive: https://incogtalkk.netlify.app/\nRepo: https://github.com/likhith3035/livetalkbylikki",
    followUps: [
      { label: 'Hostel Portal', q: 'Tell me about Hostel Portal' },
      { label: 'All Projects', q: 'What has Likhith built?' },
    ],
  },
  {
    id: 'hostelportal',
    phrases: ['hostel portal', 'room allocation', 'nbkr hostel'],
    keywords: ['hostel', 'mess', 'allocation'],
    weight: 4,
    answers: [
      "Hostel Portal is a Firebase-powered institutional management system for NBKR with real-time room allocation, mess menus, and student services.\nLive: https://nbkristhostelportal.netlify.app/\nRepo: https://github.com/likhith3035/hostel-portal-2",
    ],
    moreDetails:
      "Hostel Portal details:\n• Built with React + Firebase Firestore for instant real-time room allocation, mess menu updates, and hostel services.\nLive: https://nbkristhostelportal.netlify.app/\nRepo: https://github.com/likhith3035/hostel-portal-2",
    followUps: [
      { label: 'Incog Talkk', q: 'Tell me about Incog Talkk' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'hackathons',
    phrases: ['hackathon achievements', 'hackathon wins', 'ieee cis', 'chatbot buildathon', 'srm ap', 'schrodinger'],
    keywords: ['hackathon', 'hackathons', 'award', 'awards', 'prize', 'winner', 'finalist', 'accolade', 'accolades', 'achievement', 'achievements', 'techtatva', 'buildathon', 'ieee', 'srm', 'srmap'],
    weight: 3,
    answers: [
      "Hackathon highlights:\n• 2nd Prize Winner — IEEE-CIS Chatbot Buildathon (TECHTATVA 2K25, NBKRIST)\n• National Finalist — HackPrix Season 3 (36-hour sprint, StudentHub PWA)\n• Hackathon Recognition — Mission Schrödinger's Cat (SRM AP University, 1,200+ participants)",
    ],
    moreDetails:
      "More about Likhith's hackathons:\n• IEEE-CIS Chatbot Buildathon (2nd Prize): Built & deployed a working conversational AI chatbot under timed contest conditions at TECHTATVA 2K25.\n• HackPrix Season 3 (National Finalist): Shipped StudentHub PWA with Supabase + Sarvam AI voice assistant in 36 hours.\n• Mission Schrödinger's Cat (SRM AP): Competed among 1,200+ participants and earned hackathon recognition.",
    followUps: [
      { label: 'StudentHub', q: 'Tell me about StudentHub' },
      { label: 'Experience', q: 'Tell me about your experience' },
    ],
  },
  {
    id: 'kiosk-vision',
    phrases: ['kiosk vision', 'self-service kiosk'],
    keywords: ['kiosk', 'gesture', 'shopping'],
    weight: 4,
    answers: ['Kiosk Vision is an accessible shopping kiosk with voice ordering, shopping list scanning and gesture controls. It runs on a local network. https://github.com/likhith3035/Kiosk-vision'],
    moreDetails: 'The project uses React, TypeScript and FastAPI, with Whisper for speech, Tesseract for OCR and MediaPipe for gestures.',
    followUps: [{ label: 'Projects', q: 'What has Likhith built?' }],
  },
  {
    id: 'experience',
    actions: [{ type: 'scroll:#experience', label: 'View experience' }],
    phrases: ['datavalley', 'apsche', 'data science internship', 'work experience', 'cybersecurity intern', 'supraja technologies'],
    keywords: ['datavalley', 'apsche', 'experience', 'interned', 'internships', 'intern', 'internship', 'supraja', 'metasploit', 'pentest', 'penetration', 'cybersecurity', 'security'],
    weight: 3,
    answers: ["Likhith completed two internships. At Datavalley India with APSCHE, he studied machine learning and deep learning in May and June 2026. At Supraja Technologies, he worked on cybersecurity and vulnerability assessments in June and July 2025."],
    moreDetails:
      "Internships:\n• Data Science with AI at Datavalley India in collaboration with APSCHE, 1 May – 30 June 2026.\n• On-site Cybersecurity Intern at Supraja Technologies (June–July 2025).\n• Focus: Metasploit penetration testing, vulnerability analysis, ethical hacking & network hardening.\n• Related build: Secure Vault — AES-256-CBC folder encryption with Gmail API OTP delivery.",
    followUps: [
      { label: 'AI projects', q: 'What AI tools does Likhith use?' },
      { label: 'Résumé', q: 'Show me the resume' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'resume',
    phrases: ['view resume', 'download resume', 'show cv'],
    keywords: ['resume', 'cv', 'biodata'],
    weight: 4,
    answers: [
      "You can view or download Kami Likhith's latest resume using the button below (or directly at https://devlikhith.vercel.app/resume.pdf).",
    ],
    actions: [{ type: 'resume', label: 'View Resume' }],
    followUps: [
      { label: 'Experience', q: 'Tell me about your experience' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'projects',
    actions: [{ type: 'scroll:#projects', label: 'Explore projects' }],
    phrases: ['what projects', 'featured projects', 'your work', 'key projects'],
    keywords: ['project', 'projects', 'portfolio', 'built'],
    weight: 2,
    answers: ["I’d start with AuraMusic to see how Likhith handles real-time audio, or OwnDocs to see how he builds offline mobile tools. If you’re evaluating client work, look at SV Care Diagnostics for bilingual lab bookings."],
    followUps: [
      { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
      { label: 'OwnDocs', q: 'Tell me about OwnDocs' },
      { label: 'SV Care', q: 'Tell me about SV Care Diagnostics' },
    ],
  },
  {
    id: 'skills',
    phrases: ['tech stack', 'programming languages', 'what skills'],
    keywords: ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'frameworks', 'frontend', 'backend', 'tools'],
    weight: 3,
    answers: ["Likhith uses Kotlin and Compose for mobile apps, React and Next.js for websites, and Python for AI features. For a concrete backend example, he used Go and WebSockets to keep AuraMusic listeners in sync."],
    followUps: [
      { label: 'Projects', q: 'What has Likhith built?' },
      { label: 'AI Tools', q: 'What AI tools do you use?' },
    ],
  },
  {
    id: 'ai',
    phrases: ['ai tools', 'machine learning', 'rag pipeline', 'local llm'],
    keywords: ['ai', 'llm', 'llms', 'langchain', 'rag', 'ollama', 'sarvam', 'llama', 'ml'],
    weight: 2,
    answers: ["One example is his department assistant. Instead of asking students to search through circulars and syllabi, it retrieves relevant passages to answer questions. For Kiosk Vision, he used voice, text recognition and gestures to make shopping more accessible."],
    followUps: [
      { label: 'CampusIQ', q: 'Tell me about CampusIQ' },
      { label: 'StudentHub', q: 'Tell me about StudentHub' },
    ],
  },
  {
    id: 'education',
    phrases: ['where do you study', 'your college', 'your degree'],
    keywords: ['education', 'college', 'study', 'degree', 'btech', 'nbkrist', 'school', 'cgpa', 'grades', 'university', 'batch'],
    weight: 3,
    answers: ["Likhith is studying AI and Data Science at NBKRIST in Andhra Pradesh. His B.Tech runs from 2023 to 2027, and his listed CGPA is 7.5 out of 10."],
    followUps: [
      { label: 'Hackathons', q: 'Tell me about your hackathon achievements' },
      { label: 'Experience', q: 'Tell me about your experience' },
    ],
  },
  {
    id: 'availability',
    phrases: ['why hire', 'why should i hire', 'open to work', 'available for internships', 'looking for work'],
    keywords: ['hiring', 'availability', 'available'],
    weight: 4,
    answers: ["Yes, Likhith is open to internships and freelance projects. If you have a role in mind, I can help you compare its requirements with his work or draft a message to him."],
    actions: [{ type: 'contact', label: 'Contact Likhith' }, { type: 'resume', label: 'View résumé' }],
    followUps: [{label: 'Projects', q: 'What projects has Likhith built?'}, {label: 'Internships', q: 'Where has Likhith interned?'}],
  },
  {
    id: 'contact',
    phrases: ['contact you', 'get in touch', 'reach out', 'hire you', 'available for hire', 'mail id', 'email id', 'phone number', 'mobile number', 'contact number', 'his mail', 'your mail'],
    keywords: ['contact', 'email', 'mail', 'gmail', 'phone', 'number', 'call', 'reach', 'hire', 'freelance', 'available', 'internship', 'whatsapp', 'message'],
    weight: 3,
    answers: [
      "Reach Kami Likhith directly:\n• Email: kamilikhith@gmail.com\n• Phone: +91 8885426155\n• LinkedIn: https://linkedin.com/in/likhith-kami\n\nOpen to mobile/full-stack internships, freelance projects, and engineering roles.",
    ],
    moreDetails:
      "All contact & social channels:\n• Email: kamilikhith@gmail.com\n• Phone: +91 8885426155\n• GitHub: https://github.com/likhith3035\n• LinkedIn: https://linkedin.com/in/likhith-kami\n• Instagram: https://www.instagram.com/lucky__likhith/ (@lucky__likhith)\n\nUse the buttons below to send a message directly or copy his email.",
    actions: [
      { type: 'contact', label: 'Send Message' },
      { type: 'copy-email', label: 'Copy Email' },
    ],
    followUps: [
      { label: 'View Resume', q: 'Show me your resume' },
      { label: 'Socials', q: 'Show me your social links' },
    ],
  },
  {
    id: 'socials',
    phrases: ['social links', 'your github', 'your linkedin', 'your instagram'],
    keywords: ['github', 'linkedin', 'instagram', 'insta', 'social', 'socials', 'repo', 'repositories'],
    weight: 3,
    answers: [
      "Connect with Kami Likhith:\n• GitHub: https://github.com/likhith3035\n• LinkedIn: https://linkedin.com/in/likhith-kami\n• Instagram: https://www.instagram.com/lucky__likhith/ (@lucky__likhith)",
    ],
    followUps: [
      { label: 'Contact', q: 'How can I reach Likhith?' },
      { label: 'Projects', q: 'What has Likhith built?' },
    ],
  },
  {
    id: 'about',
    phrases: ['who is likhith', 'who is kami', 'about yourself', 'introduce yourself', 'who are you'],
    keywords: ['about', 'likhith', 'kami', 'kamilikhith', 'introduce', 'bio'],
    weight: 2,
    answers: [
      "Kami Likhith is a forward deployed engineer and mobile app developer studying AI and Data Science at NBKRIST. He builds Android apps with Kotlin and full-stack websites with React. His work includes AuraMusic, SV Care Diagnostics and CampusIQ.",
    ],
    moreDetails:
      "More about Kami Likhith:\n• Based in Srikalahasti, Andhra Pradesh, India (IST / UTC+05:30).\n• B.Tech AI & Data Science @ NBKRIST (2023–2027) · CGPA: 7.5 / 10.\n• Data Science with AI at Datavalley India (May–June 2026) and cybersecurity at Supraja Technologies (June–July 2025).\n• 2nd Prize at IEEE-CIS Chatbot Buildathon (TECHTATVA 2K25) & HackPrix Season 3 National Finalist.\n• Flagship project: AuraMusic v3.5.0 (400K+ lines, 150+ downloads across Android, Desktop & TV).\n• Open to internships, freelance projects, and software engineering roles.",
    followUps: [
      { label: 'Projects', q: 'What has Likhith built?' },
      { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'location',
    phrases: ['where are you from', 'where do you live', 'based in'],
    keywords: ['location', 'city', 'state', 'srikalahasti', 'andhra', 'india', 'timezone'],
    weight: 3,
    answers: [
      "Kami Likhith is based in Srikalahasti, Andhra Pradesh, India (IST / UTC+05:30).",
    ],
    followUps: [
      { label: 'Education', q: 'Where do you study?' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'greeting',
    phrases: ['good morning', 'good afternoon', 'good evening'],
    keywords: ['hello', 'hi', 'hey', 'hola', 'namaste', 'yo', 'greetings'],
    weight: 1,
    exactOnly: true,
    answers: [
      "Hi! I’m Likhith’s assistant. Are you here to explore his work, discuss a role, or get in touch?",
    ],
    followUps: [
      { label: 'Projects', q: 'What has Likhith built?' },
      { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
      { label: 'Contact', q: 'How can I reach Likhith?' },
    ],
  },
  {
    id: 'thanks',
    phrases: ['thank you', 'see you'],
    keywords: ['thanks', 'thank', 'bye', 'awesome', 'cool', 'great'],
    weight: 1,
    exactOnly: true,
    answers: [
      "You’re welcome! If you’d like to follow up with Likhith, I can help you draft a message.",
    ],
    followUps: [
      { label: 'Contact', q: 'How can I reach Likhith?' },
      { label: 'View Resume', q: 'Show me your resume' },
    ],
  },
];

const DEFAULT_FOLLOWUPS = [
  { label: 'Projects', q: 'What has Likhith built?' },
  { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
  { label: 'Contact', q: 'How can I reach Likhith?' },
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchLocalKB(input) {
  const clean = input.toLowerCase().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return { entry: null, score: 0 };

  const tokens = clean.split(' ');
  let best = null;
  let bestScore = 0;

  for (const entry of KB) {
    let score = 0;

    if (entry.phrases) {
      for (const phrase of entry.phrases) {
        if (clean.includes(phrase)) score += (entry.weight || 2) * 2;
      }
    }

    for (const kw of entry.keywords) {
      if (entry.exactOnly) {
        if (tokens.includes(kw)) score += entry.weight || 1;
      } else {
        const re = new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i');
        if (re.test(clean)) score += entry.weight || 2;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return { entry: best, score: bestScore };
}

function formatEntryReply(entry, { detailed = false } = {}) {
  return {
    text: detailed && entry.moreDetails ? entry.moreDetails : entry.answers[0],
    followUps: entry.followUps || DEFAULT_FOLLOWUPS,
    actions: entry.actions || [],
    source: 'instant',
    topicId: entry.id,
  };
}

const FOLLOW_UP_MORE_RE = /^(?:even\s+more|more|more\s+please|more\s+info|more\s+details|tell\s+(?:me\s+)?more|details|detail|explain|explain\s+more|features|elaborate|go\s+on|continue|deep\s+dive|anything\s+else|what\s+else|stack|how)\??$/i;

function getFallbackReply() {
  return {
    text: "I don’t have that detail in Likhith’s portfolio. I can show you a related project or help you ask him directly.",
    followUps: DEFAULT_FOLLOWUPS,
    actions: [],
    source: 'instant',
  };
}

// Safe renderer: converts https:// URLs into links and trims trailing punctuation.
function formatText(text) {
  const urlRe = /(https:\/\/[^\s]+)/g;
  const parts = text.split(urlRe);
  return parts.map((part, i) => {
    if (part.startsWith('https://')) {
      const cleaned = part.replace(/[.,);:!?]+$/, '');
      if (!publicLink(cleaned)) return <span key={i}>{part}</span>;
      const trailing = part.slice(cleaned.length);
      return (
        <span key={i}>
          <a
            href={cleaned}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E67E22] underline font-semibold break-all hover:text-[#d35400]"
          >
            {cleaned}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

const prompts = [
  { icon: FiMail, label: 'Is Likhith available for work?', topic: 'availability' },
  { icon: FiGrid, label: 'Which project should I look at first?', topic: 'projects' },
  { icon: FiBriefcase, label: 'Where has he interned?', topic: 'experience' },
  { icon: FiCode, label: 'Which tools does he use?', topic: 'skills' },
  { icon: FiSmartphone, label: 'How does AuraMusic work?', topic: 'auramusic' },
  { icon: FiFileText, label: 'How does OwnDocs work?', topic: 'owndocs' },
  { icon: FiAward, label: 'Which events has he joined?', topic: 'hackathons' },
  { icon: FiBookOpen, label: 'What is he studying?', topic: 'education' },
  { icon: FiShoppingCart, label: 'What is Kiosk Vision?', topic: 'kiosk-vision' },
  { icon: FiCpu, label: 'How does he use AI?', topic: 'ai' },
  { icon: FiMapPin, label: 'Where is Likhith based?', topic: 'location' },
];

function choosePrompts(previous = []) {
  const pool = prompts.filter(item => !previous.includes(item));
  return Array.from({ length: 3 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

function sessionValue(key, fallback) {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

const STORAGE_KEY = 'likhith_portfolio_chat_v1';

export default function ChatBot({
  blocked,
  theme,
  viewMode,
  onSetTheme,
  onOpenPaper,
  onOpenModern,
  onFilterProjects,
  onProject,
  onContact,
  onEducation,
}) {
  const panelRef = useRef(null);
  const [shared] = useState(sharedIds);
  const [shortlist, setShortlist] = useState(() => shared.length ? shared : projectIds(sessionValue('guide.saved', [])));
  const [language,setLanguage] = useState('English');
  const [depth,setDepth] = useState('Brief');
  const [notice,setNotice] = useState('');
  const [view, setView] = useState(shared.length ? 'saved' : 'chat');
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(null);
  const [generation, setGeneration] = useState(0);
  const [copyError, setCopyError] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const [celebrating, setCelebrating] = useState(false);
  const [waving, setWaving] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const recognitionRef = useRef(null);
  const speakTimerRef = useRef(null);
  const celebrateTimerRef = useRef(null);
  const waveTimerRef = useRef(null);
  const audioRef = useRef(null);
  const ttsAbortRef = useRef(null);
  const audioCacheRef = useRef(new Map());
  const wasVoiceTurnRef = useRef(false);
  const latestSendRef = useRef(null);
  const beforeSend = useRef(null);
  const exploreRef = useRef(null);
  function show(next) {
    setView(next);
    if (exploreRef.current) exploreRef.current.scrollTop = 0;
  }
  function go(target) {
    setOpen(false);
    if (typeof target === 'string' && target.startsWith('education-')) {
      onEducation(Number(target.split('-')[1]));
    } else if (typeof target === 'string') {
      const element = document.getElementById(target);
      element?.focus({ preventScroll: true });
      element?.scrollIntoView({ block: 'center' });
    } else if (target.stack) onProject(target);
    else window.__openCredentialModal(target);
  }
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!shared.length) return;
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [shared]);
  const [messages, setMessages] = useState(() => {
    try {
      return restoreChat(JSON.parse(sessionStorage.getItem(STORAGE_KEY)));
    } catch {
      return [];
    }
  });
  const [starters, setStarters] = useState(() => [prompts[1], prompts[0], prompts[2]]);
  const [input, setInput] = useState(() => {
    const draft = sessionValue('guide.draft','');
    return typeof draft === 'string' && !checkQuestion(draft) ? draft.slice(0, MAX_INPUT_LEN) : '';
  });
  useEffect(() => {
    try {
      if (input && !checkQuestion(input)) sessionStorage.setItem('guide.draft', JSON.stringify(input));
      else sessionStorage.removeItem('guide.draft');
      sessionStorage.setItem('guide.saved',JSON.stringify(shortlist));
    } catch { /* Storage is optional. */ }
  }, [input,shortlist]);
  const [typing, setTyping] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const logRef = useRef(null);
  const triggerRef = useRef(null);
  const pending = useRef(null);
  const welcome = messages.length === 0;
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      if (welcome) sessionStorage.removeItem(STORAGE_KEY);
      else if (messages.at(-1).from === 'bot') sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors.
    }
  }, [messages, welcome]);

  useEffect(() => {
    window.__openChatBot = () => setOpen(true);
    return () => {
      delete window.__openChatBot;
    };
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (!open || !log || view !== 'chat') return;
    const latest = log.lastElementChild;
    if (welcome || !latest) {
      log.scrollTop = 0;
      return;
    }
    // Start with the question and its answer together. Keep long replies readable from the top.
    const question = latest.previousElementSibling;
    const start = question && question.offsetTop + log.clientHeight >= latest.offsetTop + Math.min(latest.offsetHeight, 180)
      ? question : latest;
    log.scrollTop = Math.max(0, start.offsetTop - 12);
  }, [messages, typing, open, welcome, view]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    function fitPanel() {
      const panel = panelRef.current;
      if (!panel || !viewport) return;
      panel.style.setProperty('--chat-screen', viewport.height + 'px');
      panel.style.setProperty('--chat-offset', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px');
      panel.classList.toggle('chat-keyboard', window.innerHeight - viewport.height > 100);
    }
    fitPanel();
    viewport?.addEventListener('resize', fitPanel);
    viewport?.addEventListener('scroll', fitPanel);
    const timer = setTimeout(() => {
      if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true });
    }, 180);
    const onKeyDown = (event) => {
      if (document.querySelector('dialog[open]')) return;
      if ((event.ctrlKey || event.metaKey) && ['/', 'Enter'].includes(event.key)) {
        event.preventDefault();
        if (event.key === '/') setView(v => v === 'options' ? 'chat' : 'options');
        else setExpanded(v => !v);
      }
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (open) {
      setWaving(true);
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
      waveTimerRef.current = setTimeout(() => setWaving(false), 2600);
    }
    return () => {
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
      clearTimeout(timer);
      viewport?.removeEventListener('resize', fitPanel);
      viewport?.removeEventListener('scroll', fitPanel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => () => pending.current?.abort(), []);

  useEffect(() => {
    if (!cooldownUntil) return;
    const timer = setTimeout(() => setCooldownUntil(0), Math.max(0, cooldownUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [cooldownUntil]);

  const undoMapRef = useRef({});
  const runAgentActions = async (rawActions = []) => {
    const badges = [];
    const seen = new Set();
    for (const raw of rawActions) {
      const action = validateAgentAction(raw);
      if (!action) continue;
      const key = JSON.stringify(action);
      if (seen.has(key)) continue;
      seen.add(key);

      let undoId = null;
      if (action.type === 'open_gallery') {
        const project = byId(action.projectId);
        if (!project) continue;
        onProject?.(project);
      } else if (action.type === 'filter_projects') {
        const prevMode = viewMode;
        onFilterProjects?.(action.category);
        undoId = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        undoMapRef.current[undoId] = () => {
          onFilterProjects?.('All');
          if (prevMode === 'paper') onOpenPaper?.();
        };
      } else if (action.type === 'set_theme') {
        const prevTheme = theme;
        onSetTheme?.(action.theme);
        if (prevTheme && prevTheme !== action.theme) {
          undoId = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          undoMapRef.current[undoId] = () => onSetTheme?.(prevTheme);
        }
      } else if (action.type === 'open_paper') {
        onOpenPaper?.();
        undoId = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        undoMapRef.current[undoId] = () => onOpenModern?.();
      } else if (action.type === 'open_modern') {
        onOpenModern?.();
        undoId = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        undoMapRef.current[undoId] = () => onOpenPaper?.();
      } else if (action.type === 'open_resume') {
        window.__openResumeModal?.();
        setOpen(false);
      } else if (action.type === 'copy_contact') {
        const val = action.field === 'email' ? 'kamilikhith@gmail.com' : '+918885426155';
        try {
          await navigator.clipboard.writeText(val);
        } catch {
          setCopyError(true);
          continue;
        }
      } else if (action.type === 'draft_contact') {
        setOpen(false);
        onContact?.(action.message);
      } else if (action.type === 'scroll_section') {
        if (viewMode === 'paper') onOpenModern?.();
        requestAnimationFrame(() => {
          document.getElementById(action.section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      const label = describeAgentAction(action);
      if (label) badges.push({ label, undoId });
    }
    if (badges.length > 0) {
      setCelebrating(true);
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = setTimeout(() => setCelebrating(false), 1800);
    }
    return badges;
  };

  const handleAction = async (type) => {
    if (type === 'resume') {
      window.__openResumeModal?.();
      setOpen(false);
    } else if (type === 'contact') {
      window.__openContactModal?.();
      setOpen(false);
    } else if (type === 'copy-email') {
      try { await navigator.clipboard.writeText('kamilikhith@gmail.com'); } catch { setCopyError(true); return; }
      setCopiedKey('copy-email');
      setTimeout(() => setCopiedKey(null), 1800);
    } else if (type === 'copy-phone') {
      try { await navigator.clipboard.writeText('+918885426155'); } catch { setCopyError(true); return; }
      setCopiedKey('copy-phone');
      setTimeout(() => setCopiedKey(null), 1800);
    } else if (type.startsWith('project:')) {
      const project = byId(type.slice('project:'.length));
      if (project) onProject?.(project);
    } else if (type.startsWith('scroll:')) {
      const selector = type.slice('scroll:'.length);
      setOpen(false);
      setTimeout(() => {
        document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  const getSmartActions = (replyText, userText, fallbackEntry) => {
    const actions = [];
    const combined = `${replyText} ${userText}`.toLowerCase();
    const hasPhone = /88854\s*26155/.test(replyText);
    const hasEmail = /kamilikhith@gmail\.com/i.test(replyText);
    const hasResume = /resume\.pdf|resume/i.test(replyText) || fallbackEntry?.id === 'resume';

    const mentioned = findMentionedProjects(userText);
    if (mentioned.length >= 2) {
      mentioned.slice(0, 2).forEach((id) => {
        if (byId(id)) actions.push({ type: `project:${id}`, label: `Open ${PROJECT_LABELS[id] || id}` });
      });
      return actions;
    }

    if (hasPhone) actions.push({ type: 'copy-phone', label: 'Copy Number' });
    if (hasEmail) actions.push({ type: 'copy-email', label: 'Copy Email' });
    if (hasResume) actions.push({ type: 'resume', label: 'View Resume' });
    if (hasPhone || hasEmail || /send\s+(?:a\s+)?(?:message|hi|hello)/i.test(userText)) {
      actions.push({ type: 'contact', label: 'Send Message' });
    }
    if (actions.length === 0) {
      if (/auramusic|owndocs|campusiq|sv\s*care|studenthub|secure\s*vault|incog|hostel|projects/i.test(combined)) {
        actions.push({ type: 'scroll:#projects', label: 'View Projects' });
      } else if (/supraja|intern|experience|hackathon|buildathon/i.test(combined)) {
        actions.push({ type: 'scroll:#experience', label: 'View Experience' });
      } else if (/nbkrist|about|cgpa|education/i.test(combined)) {
        actions.push({ type: 'scroll:#about', label: 'Go to About' });
      }
    }
    return actions.slice(0, 3);
  };

  const getSmartFollowUps = (replyText, userText, fallbackEntry) => {
    const ctx = `${replyText} ${userText}`.toLowerCase();
    if (/owndocs/.test(ctx)) {
      return [
        { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
        { label: 'OwnDocs APK size?', q: 'What is the OwnDocs APK size?' },
        { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
      ];
    }
    if (/auramusic/.test(ctx)) {
      return [
        { label: 'OwnDocs', q: 'Tell me about OwnDocs' },
        { label: 'Codebase Scale', q: 'How many lines of code does AuraMusic have?' },
        { label: 'Tech Stack', q: 'Which tools does Likhith use?' },
      ];
    }
    if (/campusiq|studenthub|sv\s*care/.test(ctx)) {
      return [
        { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
        { label: 'Hackathons', q: 'Tell me about your hackathon achievements' },
        { label: 'Why hire Likhith?', q: 'Why should I hire Likhith?' },
      ];
    }
    if (/88854|kamilikhith@gmail|contact|send\s+(?:hi|message)/.test(ctx)) {
      return [
        { label: 'View Resume', q: 'Show me your resume' },
        { label: 'Projects', q: 'What has Likhith built?' },
        { label: 'Availability', q: 'Is Likhith available for internships or freelance?' },
      ];
    }
    if (/hackathon|supraja|intern|buildathon|hackprix/.test(ctx)) {
      return [
        { label: 'Why hire Likhith?', q: 'Why should I hire Likhith?' },
        { label: 'Resume', q: 'Show me your resume' },
        { label: 'Projects', q: 'What has Likhith built?' },
      ];
    }
    return fallbackEntry?.followUps || DEFAULT_FOLLOWUPS;
  };

  const stop = event => {
    event.preventDefault();
    pending.current?.abort();
    pending.current = null;
    setMessages(beforeSend.current.messages);
    setInput(beforeSend.current.text);
    setEditing(beforeSend.current.index);
    setTyping(false);
    setCooldownUntil(0);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setSpeechSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    const hasTts = Boolean(window.speechSynthesis);
    setTtsSupported(hasTts);
    // Preload voices in Chrome so getVoices() isn't empty on first tap
    const warmVoices = () => window.speechSynthesis?.getVoices?.();
    if (hasTts) {
      warmVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    }
    return () => {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (hasTts) window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
      try { ttsAbortRef.current?.abort(); } catch { /* ignore */ }
      try { audioRef.current?.pause(); } catch { /* ignore */ }
      try { recognitionRef.current?.abort(); } catch { /* ignore */ }
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    };
  }, []);

  const LANG_LOCALE = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN' };

  const stopSpeaking = () => {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    try { ttsAbortRef.current?.abort(); } catch { /* ignore */ }
    ttsAbortRef.current = null;
    if (audioRef.current) {
      try { audioRef.current.pause(); audioRef.current.currentTime = 0; } catch { /* ignore */ }
      audioRef.current = null;
    }
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setSpeakingIdx(null);
  };

  const fallbackBrowserSpeak = (spoken, idx) => {
    if (!ttsSupported || typeof window === 'undefined' || !window.speechSynthesis) {
      setSpeakingIdx(null);
      return;
    }
    speakTimerRef.current = setTimeout(() => {
      try {
        window.speechSynthesis.resume?.();
        const utter = new SpeechSynthesisUtterance(spoken);
        const locale = LANG_LOCALE[language] || 'en-IN';
        utter.lang = locale;
        utter.rate = 1.0;
        const voices = window.speechSynthesis.getVoices?.() || [];
        const prefix = locale.slice(0, 2).toLowerCase();
        const match =
          voices.find((v) => v.lang?.toLowerCase() === locale.toLowerCase()) ||
          voices.find((v) => v.lang?.toLowerCase().startsWith(prefix)) ||
          voices.find((v) => v.default);
        if (match) utter.voice = match;
        utter.onend = () => setSpeakingIdx(null);
        utter.onerror = () => setSpeakingIdx(null);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingIdx(null);
      }
    }, 65);
  };

  const playAudioUrl = (url, idx) => {
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => {
      if (audioRef.current === audio) audioRef.current = null;
      setSpeakingIdx(null);
    };
    audio.onerror = () => {
      if (audioRef.current === audio) audioRef.current = null;
      setSpeakingIdx(null);
    };
    audio.play().catch(() => setSpeakingIdx(null));
  };

  const speakText = async (text, idx) => {
    const spoken = String(text || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[•▹]/g, ', ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 420);
    if (!spoken) return;

    stopSpeaking();
    setSpeakingIdx(idx);

    // 1. Check in-memory audio cache first (0ms replay, 0 quota used)
    const cacheKey = `${language}:${spoken}`;
    const cachedUrl = audioCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      playAudioUrl(cachedUrl, idx);
      return;
    }

    // 2. Try free neural Gemini TTS (/api/tts) for natural Indian English & Telugu
    const controller = new AbortController();
    ttsAbortRef.current = controller;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spoken, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (controller.signal.aborted) return;
      if (res.ok && data?.audio) {
        const bytes = Uint8Array.from(atob(data.audio), (c) => c.charCodeAt(0));
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        const url = URL.createObjectURL(blob);
        if (audioCacheRef.current.size > 20) {
          const oldest = audioCacheRef.current.keys().next().value;
          URL.revokeObjectURL(audioCacheRef.current.get(oldest));
          audioCacheRef.current.delete(oldest);
        }
        audioCacheRef.current.set(cacheKey, url);
        playAudioUrl(url, idx);
        return;
      }
    } catch {
      if (controller.signal.aborted) return;
    } finally {
      if (ttsAbortRef.current === controller) ttsAbortRef.current = null;
    }

    // 3. Fallback to browser TTS only if neural API is unavailable
    fallbackBrowserSpeak(spoken, idx);
  };

  const toggleSpeak = (text, idx) => {
    if (speakingIdx === idx) {
      stopSpeaking();
      return;
    }
    speakText(text, idx);
  };

  const toggleVoiceInput = () => {
    if (!speechSupported || typing) return;
    if (listening) {
      try { recognitionRef.current?.stop(); } catch { /* ignore */ }
      return;
    }
    stopSpeaking();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.lang = LANG_LOCALE[language] || 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let latestTranscript = '';
      let hadError = false;

      rec.onstart = () => {
        setNotice('Listening… speak now');
        setListening(true);
      };
      rec.onresult = (event) => {
        // Rebuild from index 0 every time so Android Chrome never duplicates transcripts.
        const parts = [];
        for (let i = 0; i < event.results.length; i++) {
          const t = event.results[i][0]?.transcript;
          if (t) parts.push(t.trim());
        }
        latestTranscript = parts.join(' ').trim();
        setInput(latestTranscript.slice(0, MAX_INPUT_LEN));
      };
      rec.onnomatch = () => {
        hadError = true;
        setNotice('Could not catch that — try speaking clearly or type instead.');
      };
      rec.onerror = (event) => {
        hadError = true;
        setListening(false);
        recognitionRef.current = null;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setNotice('Microphone blocked. Allow mic permission in browser settings.');
        } else if (event.error === 'no-speech') {
          setNotice('No speech detected — tap the mic and try again.');
        } else if (event.error === 'network') {
          setNotice('Speech service needs an internet connection.');
        } else if (event.error !== 'aborted') {
          setNotice('Voice input unavailable right now. Please type instead.');
        } else {
          setNotice('');
        }
      };
      rec.onend = () => {
        setListening(false);
        recognitionRef.current = null;
        const spokenQuery = latestTranscript.trim().slice(0, MAX_INPUT_LEN);
        if (spokenQuery && !hadError) {
          setNotice('');
          wasVoiceTurnRef.current = true;
          latestSendRef.current?.(spokenQuery, { fromVoice: true, index: editing });
        } else if (!hadError) {
          setNotice('');
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
      setNotice('Voice input could not start. Please type your message.');
    }
  };

  const resetChat = () => {
    try { recognitionRef.current?.abort(); } catch { /* ignore */ }
    setListening(false);
    stopSpeaking();
    setEditing(null);
    setGeneration(n => n + 1);
    setNotice('');
    setShortlist([]);
    if (shared.length) {
      const url = new URL(location.href);
      url.searchParams.delete('work');
      window.history.replaceState(window.history.state,'',url);
    }
    setCopyError(false);
    show('chat');
    beforeSend.current = null;
    pending.current?.abort();
    pending.current = null;
    setCooldownUntil(0);
    setMessages([]);
    setStarters(choosePrompts);
    setCopiedKey(null);
    setInput('');
    setTyping(false);
  };

  const copyReply = async (text, idx) => {
    try { await navigator.clipboard.writeText(text); setCopyError(false); } catch { setCopyError(true); return; }
    setCopiedKey(`msg-${idx}`);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const send = async (override, { fromChip = false, fromVoice = false, topic, index = null } = {}) => {
    const text = (override ?? input).trim().slice(0, MAX_INPUT_LEN);
    if (!text || typing || pending.current) return;
    if (!fromChip && !fromVoice && Date.now() < cooldownUntil) return;

    const warning = checkQuestion(text);
    setNotice(warning);
    if (warning) return;
    const base = index === null ? messages : messages.slice(0, index);
    beforeSend.current = { messages, text, index };
    setEditing(null);
    setCopyError(false);
    const request = new AbortController();
    pending.current = request;
    const userMsg = { from: 'user', text };
    const nextHistory = [...base, userMsg]
      .slice(-10)
      .map((m) => ({
        role: m.from === 'bot' ? 'assistant' : 'user',
        content: m.text,
      }));

    setCopiedKey(null);
    setMessages([...base.slice(-2 * (MAX_EXCHANGES - 1)), userMsg]);
    setInput('');
    setTyping(true);

    const entry = topic ? KB.find(item => item.id === topic) : matchLocalKB(text).entry;
    const previous = FOLLOW_UP_MORE_RE.test(text)
      ? KB.find(item => item.id === base.at(-1)?.topicId)
      : null;
    const localReply = () => {
      if (previous?.moreDetails) {
        const reply = formatEntryReply(previous, { detailed: true });
        const last = base.at(-1);
        if (last?.tourStep && last.tourStep < 3) reply.followUps = [last.followUps[0], ...reply.followUps];
        return reply;
      }
      return entry ? formatEntryReply(entry) : getFallbackReply();
    };
    const finish = reply => {
      if (request.signal.aborted) return;
      beforeSend.current = null;
      if (reply.source === 'instant' && language !== 'English') setNotice('Showing an available English answer.');
      const related = reply.projects?.filter(byId) || [];
      const followUps = reply.followUps?.length || !related.length ? reply.followUps : related.slice(0,2).map(id => {
        const name = byId(id).title;
        return { label: 'About ' + name, q: 'How does ' + name + ' work?' };
      });
      const message = tidyReply({ from: 'bot', ...reply, followUps });
      const speakIdx = [...base.slice(-2 * (MAX_EXCHANGES - 1)), userMsg].length;
      setMessages(prev => [...prev, message]);
      pending.current = null;
      setTyping(false);
      if (wasVoiceTurnRef.current) {
        wasVoiceTurnRef.current = false;
        speakText(message.text, speakIdx);
      }
    };

    const directAction = !topic && !fromChip ? detectDirectAgentAction(text) : null;
    if (directAction) {
      const actionBadges = await runAgentActions([directAction]);
      if (actionBadges.length > 0) {
        const confirmationMap = {
          open_gallery: `Opened ${PROJECT_LABELS[directAction.projectId] || directAction.projectId} right behind the chat so you can browse the screens.`,
          filter_projects:
            directAction.category === 'All'
              ? 'Reset the Projects grid to show all of Likhith’s projects.'
              : `Filtered the Projects grid to ${directAction.category} builds right behind the chat.`,
          set_theme: `Switched the portfolio to ${directAction.theme} mode.`,
          open_paper: 'Opened the interactive Paperfolio deck (/paper). You can switch back to Modern view anytime.',
          open_modern: 'Switched back to the Modern scrollable portfolio view.',
          open_resume: 'Opened Likhith’s résumé.',
          copy_contact:
            directAction.field === 'email'
              ? 'Copied kamilikhith@gmail.com to your clipboard.'
              : 'Copied +91 88854 26155 to your clipboard.',
          draft_contact:
            'I opened the contact form with a draft ready — review it, add your name and email, and click Send when ready.',
        };
        finish({
          text: confirmationMap[directAction.type] || 'Done!',
          topicId: entry?.id,
          actionBadges,
          followUps: entry?.followUps || DEFAULT_FOLLOWUPS,
          actions: directAction.type === 'copy_contact' ? [] : getSmartActions('', text, entry),
          source: 'instant',
        });
        return;
      }
    }

    const tour = !topic && tourReply(text);
    const direct = tour || (!topic && portfolioReply(text));
    const customized = language !== 'English' || depth !== 'Brief';
    if (direct && (!customized || (tour && language === 'English'))) {
      finish(direct);
      return;
    }
    if (!customized && (previous?.moreDetails || (entry && (fromChip || (entry.exactOnly && !text.includes(' ')))))) {
      setTimeout(() => finish(localReply()), 180);
      return;
    }

    setCooldownUntil(Date.now() + COOLDOWN_MS);
    try {
      const res = await fetch('/api/chat', {
        signal: request.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language, depth, history: nextHistory.slice(0, -1) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data?.reply === 'string' && data.reply && checkedOutput(data.reply)) {
        const actionBadges =
          Array.isArray(data.agentActions) && data.agentActions.length > 0
            ? await runAgentActions(data.agentActions)
            : [];
        finish({
          text: data.reply,
          topicId: direct?.topicId || entry?.id,
          projects: direct?.projects,
          tourStep: tour?.tourStep,
          actionBadges,
          followUps: tour?.followUps || (data.followUps?.length ? data.followUps : getSmartFollowUps(data.reply, text, entry)),
          actions: tour?.actions || getSmartActions(data.reply, text, entry),
          source: data.provider === 'guardrail' ? 'instant' : 'ai',
        });
      } else {
        const fallback = direct || localReply();
        if (res.status === 429) fallback.text = 'Showing a saved portfolio answer.\n\n' + fallback.text;
        finish(fallback);
      }
    } catch {
      if (!request.signal.aborted) finish(direct || localReply());
    }
  };

  useEffect(() => {
    latestSendRef.current = send;
  });

  const avatarState = listening
    ? 'listen'
    : speakingIdx !== null
      ? 'talk'
      : typing
        ? 'think'
        : celebrating
          ? 'celebrate'
          : waving
            ? 'wave'
            : 'idle';

  const avatarSubtitle = listening
    ? 'Listening to you…'
    : speakingIdx !== null
      ? `Speaking (${language})…`
      : typing
        ? 'Thinking…'
        : celebrating
          ? 'Action complete!'
          : 'Guide to Kami Likhith’s work';

  const canSend = input.trim().length > 0 && !typing && !cooldownUntil;

  return (
    <>
      <AssistantLauncher open={open} blocked={blocked} fresh={welcome && !input && !shared.length}
        triggerRef={triggerRef} toggle={() => setOpen(v => !v)}
        startTour={() => { show('chat'); setOpen(true); send(tourStart, { fromChip: true }); }} />

      <GuideContext.Provider value={{ shortlist, setShortlist }}>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Portfolio Assistant Chat"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            ref={panelRef}
            id="portfolio-chat"
            className={expanded ? 'chat-panel chat-expanded' : 'chat-panel'}
          >
            <header className="chat-heading">
              <CloneAvatar state={avatarState} size={44} />
              <div>
                <h3>Likhith’s assistant</h3>
                <p>{avatarSubtitle}</p>
              </div>
              <button onClick={() => setExpanded(v => !v)} aria-label={expanded ? 'Compact view' : 'Expand chat'} title={expanded ? 'Compact view' : 'Expand chat'}>{expanded ? <FiMinimize2 /> : <FiMaximize2 />}</button>
              <button onClick={() => show(view === 'options' ? 'chat' : 'options')} aria-label="Conversation options" aria-pressed={view === 'options'} title="Conversation options"><FiMoreHorizontal /></button>
              <button onClick={() => { stopSpeaking(); try { recognitionRef.current?.abort(); } catch { /* ignore */ } setListening(false); setOpen(false); triggerRef.current?.focus({ preventScroll: true }); }} aria-label="Close chat"><FiX /></button>
            </header>
            <div className="chat-tabs">
              <button aria-pressed={view === 'chat'} onClick={() => show('chat')}>Conversation</button>
              <button aria-pressed={!['chat','match','options'].includes(view)} onClick={() => show('explore')}>Explore</button>
              <button aria-pressed={view === 'match'} onClick={() => show('match')}>Match a role</button>
            </div>
            <div ref={exploreRef} className="chat-log" hidden={view === 'chat'}>
              {view === 'options' && <ChatOptions messages={messages} language={language} depth={depth}
                setLanguage={setLanguage} setDepth={setDepth} reset={resetChat} jump={i => {
                  show('chat');
                  requestAnimationFrame(() => {
                    const item = document.getElementById('chat-message-' + i);
                    item?.scrollIntoView({block:'center',behavior:'instant'});
                    item?.focus({preventScroll:true});
                  });
                }} />}
              <div hidden={view === 'options'}>
              <ChatExplore key={generation} view={['chat','options'].includes(view) ? 'explore' : view} show={show} go={go} messages={messages}
                contact={text => { setOpen(false); onContact(text); }} />
              </div>
            </div>
            <div hidden={view !== 'chat'} ref={logRef} role="log" aria-label="Conversation" className="chat-log">
              {welcome && (
                <div className="chat-greeting">
                  <h4>Hi, how can I help<span>?</span></h4>
                  <p>I can show you Likhith’s projects, match his skills to a role, or help you get in touch.</p>
                  <div className="chat-suggestions-title">
                    <button className="guide-start" onClick={() => send(tourStart, { fromChip: true })}>Take a quick tour <FiArrowUpRight /></button>
                    <button type="button" onClick={() => setStarters(choosePrompts)}><FiShuffle /> Shuffle</button>
                  </div>
                  <div className="chat-prompts">
                    {starters.map(({icon: Icon, label, topic}) => (
                      <button key={topic} onClick={() => send(label, { fromChip: true, topic })}>
                        <Icon />{label}<FiArrowUpRight />
                      </button>
                    ))}
                  </div>
                  <div className="chat-shortcuts">
                    <a href="/resume.pdf" target="_blank" rel="noreferrer"><FiFileText /> Résumé</a>
                    <button onClick={() => handleAction('contact')}><FiMail /> Contact Likhith</button>
                  </div>
                </div>
              )}
              {messages.map((msg, i) => {
                const isLastBot = msg.from === 'bot' && i === messages.length - 1;
                const nextStep = isLastBot && msg.tourStep < 3 && msg.followUps?.[0];
                return (
                  <div key={i} id={'chat-message-' + i} tabIndex={-1} className="space-y-2">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                    >

                      <div
                        className={msg.from === 'user' ? 'chat-question' : 'chat-answer'}
                      >
                        {msg.tourStep && <div className="guide-progress">
                          Project {msg.tourStep} of 3
                          {nextStep && <button onClick={() => send(nextStep.q, { fromChip: true })}>{nextStep.label} <FiArrowUpRight /></button>}
                        </div>}
                        {msg.from === 'bot' ? formatText(msg.text) : msg.text}
                        {msg.from === 'bot' && (
                          <span className="mt-1.5 flex items-center justify-between gap-2 text-[9px] uppercase tracking-wider font-bold text-zinc-400">
                            <MessageTools msg={msg} update={change => setMessages(prev => prev.map((m,j) => j === i ? {...m,...change} : m))} />
                            <button
                              type="button"
                              className="ce-control"
                              aria-label={speakingIdx === i ? 'Stop reading aloud' : 'Read reply aloud'}
                              aria-pressed={speakingIdx === i}
                              onClick={() => toggleSpeak(msg.text, i)}
                            >
                              {speakingIdx === i ? <FiVolumeX /> : <FiVolume2 />}
                              <span>{speakingIdx === i ? 'Stop' : 'Listen'}</span>
                            </button>
                            {isLastBot && <button type="button" className="ce-control" disabled={!!cooldownUntil} onClick={() => send(messages[i-1].text, { index: i-1 })}><FiRefreshCw /> Retry</button>}
                            <button
                              type="button"
                              onClick={() => copyReply(msg.text, i)}
                              aria-label="Copy reply"
                              className="inline-flex items-center gap-1 hover:text-[#E67E22] transition-colors cursor-pointer"
                            >
                              {copiedKey === `msg-${i}` ? <FaCheck size={8} /> : <FaCopy size={8} />}
                              <span>{copiedKey === `msg-${i}` ? 'Copied' : 'Copy'}</span>
                            </button>
                          </span>
                        )}
                      </div>
                    </motion.div>

                    {msg.from === 'user' && !typing && <button className="ce-edit" onClick={() => { setEditing(i); setInput(msg.text); inputRef.current?.focus(); }}><FiEdit2 /> Edit</button>}
                    {msg.from === 'bot' && msg.actionBadges?.length > 0 && (
                      <div className="agent-action-badges" role="status">
                        {msg.actionBadges.map((badge, idx) => (
                          <span key={idx} className="agent-action-pill">
                            <FaCheck size={9} />
                            <span>{badge.label}</span>
                            {badge.undoId && (
                              <button
                                type="button"
                                onClick={() => {
                                  const fn = undoMapRef.current[badge.undoId];
                                  if (fn) {
                                    fn();
                                    delete undoMapRef.current[badge.undoId];
                                    setMessages((prev) =>
                                      prev.map((m, j) =>
                                        j === i
                                          ? {
                                              ...m,
                                              actionBadges: m.actionBadges.map((b, k) =>
                                                k === idx ? { ...b, label: `${b.label} (undone)`, undoId: null } : b
                                              ),
                                            }
                                          : m
                                      )
                                    );
                                  }
                                }}
                              >
                                Undo
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    {msg.from === 'bot' && <AnswerEvidence message={msg} go={go} show={show} />}

                    {/* Quick actions (Resume / Contact / Copy Email) */}
                    {isLastBot && msg.actions?.length > 0 && (
                      <div className="chat-actions flex flex-wrap gap-1.5">
                        {msg.actions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleAction(action.type)}
                            className="inline-flex items-center gap-1.5 bg-[#E67E22]/10 hover:bg-[#E67E22]/20 text-[#E67E22] text-[11px] font-bold px-3 py-1.5 rounded-full border border-[#E67E22]/25 transition-all cursor-pointer"
                          >
                            {action.type === 'resume' && <FaFileAlt size={10} />}
                            {action.type === 'contact' && <FaEnvelope size={10} />}
                            {action.type.startsWith('project:') && <FaArrowDown size={9} />}
                            {action.type.startsWith('scroll:') && <FaArrowDown size={9} />}
                            {(action.type === 'copy-email' || action.type === 'copy-phone') &&
                              (copiedKey === action.type ? <FaCheck size={10} /> : <FaCopy size={10} />)}
                            {(action.type === 'copy-email' || action.type === 'copy-phone') && copiedKey === action.type
                              ? 'Copied!'
                              : action.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Follow-up suggestion chips */}
                    {isLastBot && msg.followUps && msg.followUps.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                        className="chat-followups flex flex-wrap gap-1.5 justify-start"
                      >
                        {msg.followUps.slice(nextStep ? 1 : 0).map((chip, idx) => (
                          <button
                            key={idx}
                            onClick={() => send(chip.q, { fromChip: true })}
                            className="bg-white dark:bg-[#18181c] hover:bg-zinc-50 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 text-[11px] font-bold px-3 py-1.5 rounded-full border border-zinc-200/80 dark:border-white/10 shadow-sm transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {typing && (
                <div aria-label="Preparing reply" className="chat-answer">
                  <div className="flex gap-1.5 py-2">
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            {view === 'chat' && notice && <small className="cg-notice" role="status">{notice}</small>}
            {copyError && <small role="status">Copy unavailable. Select the reply to copy it manually.</small>}
            {view === 'chat' && editing !== null && <div className="ce-editing">Resending replaces later messages.<button onClick={() => { setEditing(null); setInput(''); }}>Cancel</button></div>}
            {view === 'chat' && <form className="chat-composer" onSubmit={e => { e.preventDefault(); if (canSend) send(input, { index: editing }); }}>
              <input
                ref={inputRef}
                type="text"
                readOnly={typing}
                value={input}
                maxLength={MAX_INPUT_LEN}
                onChange={(e) => { setInput(e.target.value); setNotice(''); }}
                placeholder={listening ? 'Listening…' : 'Ask about Likhith’s work…'}
                aria-label="Message portfolio assistant"
              />
              {speechSupported && !typing && (
                <button
                  key="mic"
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={listening ? 'Stop voice input' : 'Speak your question'}
                  aria-pressed={listening}
                  title={listening ? 'Stop listening' : `Voice input (${language})`}
                  className={listening ? 'chat-mic chat-mic-active' : 'chat-mic'}
                >
                  {listening ? <FiMicOff /> : <FiMic />}
                </button>
              )}
              {typing ? <button key="stop" type="button" aria-label="Stop reply" onClick={stop}><FiSquare /></button> :
                <button key="send" type="submit" disabled={!canSend} aria-label="Send message"><FiArrowUp /></button>}
            </form>}
          </motion.div>
        )}
      </AnimatePresence>
      </GuideContext.Provider>
    </>
  );
}
