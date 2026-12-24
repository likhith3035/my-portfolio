import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPaperPlane, FaRobot, FaCommentDots, FaRedo, FaFileAlt, FaEnvelope, FaCopy, FaCheck, FaArrowDown } from 'react-icons/fa';

const MAX_INPUT_LEN = 400;
const COOLDOWN_MS = 2000;

/* ─── Verified Local Knowledge Base (Local-First) ─────────────────────── */
const KB = [
  {
    id: 'auramusic',
    phrases: ['aura music', 'listen together', 'usb dac', 'lines of code', 'how many lines'],
    keywords: ['auramusic', 'aura', 'music', 'dj', 'kotlin', 'compose', 'media3', 'exoplayer', 'apk', 'player', 'lyrics', 'loc', 'android', 'mobile'],
    weight: 4,
    answers: [
      "AuraMusic (v3.5.0) is Likhith's flagship open-source music player across Android, Desktop & Android TV with 150+ downloads and 400K+ (4L+) tracked lines (402,475 total lines across 1,263 files; 392,192 source lines).\nKey features: Dual-Deck DJ Mode, clock-synced Listen Together rooms with Voice Notes, 0ms RAM+GZIP bilingual lyrics, Bit-Perfect USB DAC output, and Telugu localization.\nPortal: https://auramusic-web-psi.vercel.app/\nGitHub: https://github.com/likhith3035/Auramusic",
    ],
    moreDetails:
      "AuraMusic v3.5.0 deep dive:\n• Codebase breakdown: 311,708 Kotlin, 45,201 XML, 14,906 C/C++ native audio & DSP, 6,125 Go backend, and 6,640 JS/MJS web & TV lines.\n• Architecture: Jetpack Compose / Compose Multiplatform, Media3 / ExoPlayer, custom Go WebSocket server for synced Listen Together rooms & Voice Notes.\n• Extras: Hands-free voice commands, parametric EQ, liquid glass UI, full Telugu (తెలుగు) localization.\nDownload / Portal: https://auramusic-web-psi.vercel.app/",
    followUps: [
      { label: 'Tech Stack', q: 'What is your tech stack?' },
      { label: 'SV Care Diagnostics', q: 'Tell me about SV Care Diagnostics' },
      { label: 'All Projects', q: 'What projects did you build?' },
    ],
  },
  {
    id: 'svcare',
    phrases: ['sv care', 'blood test', 'home sample', 'pathology lab'],
    keywords: ['svcare', 'diagnostics', 'lab', 'laboratory', 'pathology', 'clinic', 'health'],
    weight: 4,
    answers: [
      "SV Care Health Diagnostics is a live production clinical lab platform for an ISO 9001:2015 diagnostic center in Srikalahasti. It includes a 100+ test catalogue, doorstep sample booking, WhatsApp prescription uploads, and bilingual English/Telugu UI.\nLive: https://svcarehealthdiagnostics.vercel.app/\nRepo: https://github.com/likhith3035/svcare",
    ],
    moreDetails:
      "SV Care Diagnostics details:\n• Built with Next.js 14 for a real ISO 9001:2015 certified clinical pathology lab in Srikalahasti.\n• Includes 100+ searchable diagnostic tests, automated home sample collection booking, WhatsApp API prescription photo quoting, and full English/Telugu accessibility.\nLive: https://svcarehealthdiagnostics.vercel.app/",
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
      { label: 'All Projects', q: 'What projects did you build?' },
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
      { label: 'All Projects', q: 'What projects did you build?' },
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
      { label: 'Contact', q: 'How can I contact you?' },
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
    id: 'experience',
    phrases: ['work experience', 'cybersecurity intern', 'supraja technologies'],
    keywords: ['experience', 'intern', 'internship', 'supraja', 'metasploit', 'pentest', 'penetration', 'cybersecurity', 'security'],
    weight: 3,
    answers: [
      "Cybersecurity Intern at Supraja Technologies (June–July 2025): worked on hands-on penetration testing with Metasploit, vulnerability assessments, and network security auditing. Also built Secure Vault (AES-256-CBC desktop encryption).",
    ],
    moreDetails:
      "Experience & security deep dive:\n• On-site Cybersecurity Intern at Supraja Technologies (June–July 2025).\n• Focus: Metasploit penetration testing, vulnerability analysis, ethical hacking & network hardening.\n• Related build: Secure Vault — AES-256-CBC folder encryption with Gmail API OTP delivery.",
    followUps: [
      { label: 'Secure Vault', q: 'Tell me about Secure Vault' },
      { label: 'Resume', q: 'Show me your resume' },
      { label: 'Contact', q: 'How can I contact you?' },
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
      { label: 'Contact', q: 'How can I contact you?' },
    ],
  },
  {
    id: 'projects',
    phrases: ['what projects', 'featured projects', 'your work', 'key projects'],
    keywords: ['project', 'projects', 'portfolio', 'built'],
    weight: 2,
    answers: [
      "Featured projects:\n• AuraMusic v3.5.0 — Android, Desktop & TV music player (150+ downloads)\n• SV Care Diagnostics — ISO 9001:2015 clinical lab platform\n• CampusIQ — AI student analytics (KPMG Hackathon)\n• StudentHub — Campus PWA + Sarvam AI (HackPrix Finalist)\n• Secure Vault — AES-256 folder encryption\n• Incog Talkk — WebRTC P2P chat\n• Hostel Portal — Firebase room management",
    ],
    followUps: [
      { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
      { label: 'CampusIQ', q: 'Tell me about CampusIQ' },
      { label: 'SV Care', q: 'Tell me about SV Care Diagnostics' },
    ],
  },
  {
    id: 'skills',
    phrases: ['tech stack', 'programming languages', 'what skills'],
    keywords: ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'frameworks', 'frontend', 'backend', 'tools'],
    weight: 3,
    answers: [
      "Tech stack:\n• Mobile: Kotlin, Jetpack Compose, Compose Multiplatform, Media3 / ExoPlayer\n• Web: React, Next.js, Vite, Tailwind CSS, Framer Motion, PWA\n• Backend: Go, WebSockets, Firebase, Supabase, Node.js\n• AI / ML: Python, LangChain, RAG, Sarvam AI, scikit-learn, Ollama\n• Security: Metasploit, AES-256, Ethical Hacking",
    ],
    followUps: [
      { label: 'Projects', q: 'What projects did you build?' },
      { label: 'AI Tools', q: 'What AI tools do you use?' },
    ],
  },
  {
    id: 'ai',
    phrases: ['ai tools', 'machine learning', 'rag pipeline', 'local llm'],
    keywords: ['ai', 'llm', 'llms', 'langchain', 'rag', 'ollama', 'sarvam', 'llama', 'ml'],
    weight: 2,
    answers: [
      "Likhith builds applied AI tools using Python, LangChain, RAG pipelines, Sarvam AI voice APIs, scikit-learn (K-Means & SHAP in CampusIQ), and local LLMs via Ollama/Llama.",
    ],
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
    answers: [
      "Education:\n• B.Tech in AI & Data Science — NBKRIST, Vidyanagar (2023–2027) · CGPA: 7.5 / 10\n• Intermediate MPC — Vamsi Junior College, Srikalahasti (2021–2023)\n• SSC — RPBS ZP High School, Srikalahasti (2020)",
    ],
    followUps: [
      { label: 'Hackathons', q: 'Tell me about your hackathon achievements' },
      { label: 'Experience', q: 'Tell me about your experience' },
    ],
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
      { label: 'Contact', q: 'How can I contact you?' },
      { label: 'Projects', q: 'What projects did you build?' },
    ],
  },
  {
    id: 'about',
    phrases: ['who is likhith', 'who is kami', 'about yourself', 'introduce yourself', 'who are you'],
    keywords: ['about', 'likhith', 'kami', 'kamilikhith', 'introduce', 'bio'],
    weight: 2,
    answers: [
      "Kami Likhith (K. Likhith) is a Mobile App, AI & Full-Stack Developer pursuing B.Tech in AI & Data Science at NBKRIST (2023–2027). Creator of AuraMusic (v3.5.0), SV Care Diagnostics, and CampusIQ — building with Kotlin, Jetpack Compose, Python, React, Next.js, and Go.",
    ],
    moreDetails:
      "More about Kami Likhith:\n• Based in Srikalahasti, Andhra Pradesh, India (IST / UTC+05:30).\n• B.Tech AI & Data Science @ NBKRIST (2023–2027) · CGPA: 7.5 / 10.\n• Former Cybersecurity Intern at Supraja Technologies (June–July 2025).\n• 2nd Prize at IEEE-CIS Chatbot Buildathon (TECHTATVA 2K25) & HackPrix Season 3 National Finalist.\n• Flagship project: AuraMusic v3.5.0 (400K+ lines, 150+ downloads across Android, Desktop & TV).\n• Open to internships, freelance projects, and software engineering roles.",
    followUps: [
      { label: 'Projects', q: 'What projects did you build?' },
      { label: 'Tech Stack', q: 'What is your tech stack?' },
      { label: 'Contact', q: 'How can I contact you?' },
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
      { label: 'Contact', q: 'How can I contact you?' },
    ],
  },
  {
    id: 'greeting',
    phrases: ['good morning', 'good afternoon', 'good evening'],
    keywords: ['hello', 'hi', 'hey', 'hola', 'namaste', 'yo', 'greetings'],
    weight: 1,
    exactOnly: true,
    answers: [
      "Hey! I'm Likhith's portfolio assistant. Ask me about AuraMusic, his projects, tech stack, hackathons, resume, or how to contact him.",
    ],
    followUps: [
      { label: 'Projects', q: 'What projects did you build?' },
      { label: 'Tech Stack', q: 'What is your tech stack?' },
      { label: 'Contact', q: 'How can I contact you?' },
    ],
  },
  {
    id: 'thanks',
    phrases: ['thank you', 'see you'],
    keywords: ['thanks', 'thank', 'bye', 'awesome', 'cool', 'great'],
    weight: 1,
    exactOnly: true,
    answers: [
      "Glad I could help! Feel free to reach out to Likhith anytime.",
    ],
    followUps: [
      { label: 'Contact', q: 'How can I contact you?' },
      { label: 'View Resume', q: 'Show me your resume' },
    ],
  },
];

const DEFAULT_FOLLOWUPS = [
  { label: 'Projects', q: 'What projects did you build?' },
  { label: 'Tech Stack', q: 'What is your tech stack?' },
  { label: 'Contact', q: 'How can I contact you?' },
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
    text: "I can help with Kami Likhith's projects (AuraMusic, CampusIQ, SV Care, StudentHub, Secure Vault), tech stack, hackathons, experience, resume, or contact details.",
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

const INITIAL_MESSAGES = [
  {
    from: 'bot',
    text: "Hey! I'm Kami Likhith's portfolio assistant. Ask me about AuraMusic, his projects, tech stack, hackathons, or contact info.",
    followUps: [
      { label: 'AuraMusic', q: 'Tell me about AuraMusic' },
      { label: 'Projects', q: 'What projects did you build?' },
      { label: 'Tech Stack', q: 'What is your tech stack?' },
      { label: 'Resume', q: 'Show me your resume' },
    ],
    actions: [],
    source: 'instant',
  },
];

const STORAGE_KEY = 'likhith_portfolio_chat_v1';

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors (private mode / quota).
    }
    return INITIAL_MESSAGES;
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const lastTopicIdRef = useRef(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage errors.
    }
  }, [messages]);

  useEffect(() => {
    window.__openChatBot = () => setOpen(true);
    return () => {
      delete window.__openChatBot;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 180);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleAction = (type) => {
    if (type === 'resume') {
      window.__openResumeModal?.();
      setOpen(false);
    } else if (type === 'contact') {
      window.__openContactModal?.();
      setOpen(false);
    } else if (type === 'copy-email') {
      navigator.clipboard?.writeText('kamilikhith@gmail.com');
      setCopiedKey('copy-email');
      setTimeout(() => setCopiedKey(null), 1800);
    } else if (type === 'copy-phone') {
      navigator.clipboard?.writeText('+918885426155');
      setCopiedKey('copy-phone');
      setTimeout(() => setCopiedKey(null), 1800);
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

    if (hasPhone) actions.push({ type: 'copy-phone', label: 'Copy Number' });
    if (hasEmail) actions.push({ type: 'copy-email', label: 'Copy Email' });
    if (hasResume) actions.push({ type: 'resume', label: 'View Resume' });
    if (hasPhone || hasEmail || /send\s+(?:a\s+)?(?:message|hi|hello)/i.test(userText)) {
      actions.push({ type: 'contact', label: 'Send Message' });
    }
    if (actions.length === 0) {
      if (/auramusic|campusiq|sv\s*care|studenthub|secure\s*vault|incog|hostel|projects/i.test(combined)) {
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
    if (/auramusic/.test(ctx)) {
      return [
        { label: 'AuraMusic vs CampusIQ', q: 'Compare AuraMusic and CampusIQ in 2 lines' },
        { label: 'Codebase Scale', q: 'How many lines of code does AuraMusic have?' },
        { label: 'Tech Stack', q: 'What is your tech stack?' },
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
        { label: 'Projects', q: 'What projects did you build?' },
        { label: 'Availability', q: 'Is Likhith available for internships or freelance?' },
      ];
    }
    if (/hackathon|supraja|intern|buildathon|hackprix/.test(ctx)) {
      return [
        { label: 'Why hire Likhith?', q: 'Why should I hire Likhith?' },
        { label: 'Resume', q: 'Show me your resume' },
        { label: 'Projects', q: 'What projects did you build?' },
      ];
    }
    return fallbackEntry?.followUps || DEFAULT_FOLLOWUPS;
  };

  const resetChat = () => {
    lastTopicIdRef.current = null;
    setMessages(INITIAL_MESSAGES);
    setInput('');
    setTyping(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const copyReply = (text, idx) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(`msg-${idx}`);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const send = async (override, { fromChip = false } = {}) => {
    const text = (override ?? input).trim().slice(0, MAX_INPUT_LEN);
    if (!text || typing) return;
    if (!fromChip && Date.now() < cooldownUntil) return;

    const userMsg = { from: 'user', text };
    const nextHistory = [...messages, userMsg]
      .slice(-10)
      .map((m) => ({
        role: m.from === 'bot' ? 'assistant' : 'user',
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    // 1. Local-first ONLY for chip clicks and pure 1-word greetings/thanks (saves quota, stays instant).
    //    All typed natural-language questions go straight to /api/chat (Groq -> Gemini),
    //    with the local matcher + follow-up memory as fallback if offline or rate-limited.
    const { entry } = matchLocalKB(text);
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    if (entry && (fromChip || (entry.exactOnly && wordCount === 1))) {
      lastTopicIdRef.current = entry.id;
      setTimeout(() => {
        setMessages((prev) => [...prev, { from: 'bot', ...formatEntryReply(entry) }]);
        setTyping(false);
      }, 220);
      return;
    }

    // 2. Free-form / nuanced questions -> serverless Groq -> Gemini failover with rate limiting.
    setCooldownUntil(Date.now() + COOLDOWN_MS);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(0, -1),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            from: 'bot',
            text: data.reply,
            followUps:
              Array.isArray(data.followUps) && data.followUps.length > 0
                ? data.followUps
                : getSmartFollowUps(data.reply, text, entry),
            actions: getSmartActions(data.reply, text, entry),
            source: data.provider === 'guardrail' ? 'instant' : 'ai',
          },
        ]);
        setTyping(false);
        return;
      }

      // 3. Rate-limited (429) or APIs down (503) -> fall back to local matcher (with follow-up memory).
      const prevEntry =
        FOLLOW_UP_MORE_RE.test(text) && lastTopicIdRef.current
          ? KB.find((item) => item.id === lastTopicIdRef.current)
          : null;
      const fallbackMsg = prevEntry?.moreDetails
        ? formatEntryReply(prevEntry, { detailed: true })
        : entry
          ? formatEntryReply(entry)
          : getFallbackReply();
      if (entry) lastTopicIdRef.current = entry.id;
      const notice =
        res.status === 429
          ? `${data?.error || 'Rate limit reached.'}\n\n${fallbackMsg.text}`
          : fallbackMsg.text;
      setMessages((prev) => [
        ...prev,
        { from: 'bot', ...fallbackMsg, text: notice, source: 'instant' },
      ]);
    } catch {
      const prevEntry =
        FOLLOW_UP_MORE_RE.test(text) && lastTopicIdRef.current
          ? KB.find((item) => item.id === lastTopicIdRef.current)
          : null;
      const fallbackMsg = prevEntry?.moreDetails
        ? formatEntryReply(prevEntry, { detailed: true })
        : entry
          ? formatEntryReply(entry)
          : getFallbackReply();
      if (entry) lastTopicIdRef.current = entry.id;
      setMessages((prev) => [...prev, { from: 'bot', ...fallbackMsg }]);
    } finally {
      setTyping(false);
    }
  };

  const canSend = input.trim().length > 0 && !typing;

  return (
    <>
      {/* ── Trigger button ── */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-20 right-4 md:bottom-5 md:right-5 z-[90] w-14 h-14 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-[0_8px_32px_rgba(0,0,0,0.25)] flex items-center justify-center text-xl transition-colors duration-200 cursor-pointer"
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'close' : 'open'}
            initial={{ rotate: -80, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 80, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.18 }}
          >
            {open ? <FaTimes size={17} /> : <FaCommentDots size={17} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      {/* ── Chat window ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Portfolio Assistant Chat"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed z-[89] bg-white/95 dark:bg-[#0e0e12]/92 backdrop-blur-2xl border border-zinc-200/80 dark:border-white/10 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_24px_64px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden transition-colors duration-300
              bottom-36 left-3 right-3
              sm:bottom-24 sm:right-5 sm:left-auto sm:w-[380px]
              max-h-[65vh] sm:max-h-[520px]"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 bg-zinc-900/95 dark:bg-white/[0.03] border-b border-zinc-800 dark:border-white/10 flex-shrink-0 backdrop-blur-md">
              <div className="w-9 h-9 rounded-full bg-zinc-800 dark:bg-white/10 border border-zinc-700 dark:border-white/10 flex items-center justify-center flex-shrink-0">
                <FaRobot className="text-[#E67E22]" size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-extrabold text-white text-sm leading-tight">Portfolio Assistant</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 animate-pulse" />
                  <p className="text-[10px] text-zinc-400 font-semibold">Instant + AI Hybrid · Guardrailed</p>
                </div>
              </div>
              <button
                onClick={resetChat}
                aria-label="Reset chat"
                title="Reset chat"
                className="w-7 h-7 rounded-full bg-zinc-800 dark:bg-white/10 hover:bg-zinc-700 dark:hover:bg-white/20 flex items-center justify-center text-zinc-400 hover:text-white transition-all active:scale-95 flex-shrink-0 cursor-pointer"
              >
                <FaRedo size={10} />
              </button>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="w-7 h-7 rounded-full bg-zinc-800 dark:bg-white/10 hover:bg-zinc-700 dark:hover:bg-white/20 flex items-center justify-center text-zinc-400 hover:text-white transition-all active:scale-95 flex-shrink-0 cursor-pointer"
              >
                <FaTimes size={11} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/60 dark:bg-[#0a0a0c]/80">
              {messages.map((msg, i) => {
                const isLastBot = msg.from === 'bot' && i === messages.length - 1;
                return (
                  <div key={i} className="space-y-2">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.from === 'bot' && (
                        <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                          <FaRobot size={9} className="text-[#E67E22]" />
                        </div>
                      )}
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm font-medium whitespace-pre-line leading-relaxed shadow-sm ${
                          msg.from === 'user'
                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-br-sm'
                            : 'bg-white dark:bg-[#18181c] text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-white/5 rounded-bl-sm'
                        }`}
                      >
                        {msg.from === 'bot' ? formatText(msg.text) : msg.text}
                        {msg.from === 'bot' && msg.source === 'ai' && (
                          <span className="mt-1.5 flex items-center justify-between gap-2 text-[9px] uppercase tracking-wider font-bold text-zinc-400">
                            <span>AI reply</span>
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

                    {/* Quick actions (Resume / Contact / Copy Email) */}
                    {msg.from === 'bot' && msg.actions?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-8">
                        {msg.actions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleAction(action.type)}
                            className="inline-flex items-center gap-1.5 bg-[#E67E22]/10 hover:bg-[#E67E22]/20 text-[#E67E22] text-[11px] font-bold px-3 py-1.5 rounded-full border border-[#E67E22]/25 transition-all cursor-pointer"
                          >
                            {action.type === 'resume' && <FaFileAlt size={10} />}
                            {action.type === 'contact' && <FaEnvelope size={10} />}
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
                        className="flex flex-wrap gap-1.5 pl-8 justify-start"
                      >
                        {msg.followUps.map((chip, idx) => (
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
                <div className="flex items-end gap-2">
                  <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <FaRobot size={9} className="text-[#E67E22]" />
                  </div>
                  <div className="bg-white dark:bg-[#18181c] border border-zinc-200/60 dark:border-white/5 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5 shadow-sm">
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
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 p-3 border-t border-zinc-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0e0e12]/95 backdrop-blur-md flex-shrink-0">
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={MAX_INPUT_LEN}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Ask about projects, skills..."
                aria-label="Message portfolio assistant"
                className="flex-1 bg-zinc-100 dark:bg-white/[0.05] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 rounded-full px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-[#E67E22]/30 transition-all border border-transparent dark:border-white/5"
              />
              <motion.button
                onClick={() => send()}
                disabled={!canSend}
                aria-label="Send message"
                whileHover={canSend ? { scale: 1.07 } : undefined}
                whileTap={canSend ? { scale: 0.93 } : undefined}
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                  canSend
                    ? 'bg-[#E67E22] text-white shadow-[0_4px_16px_rgba(230,126,34,0.35)] hover:bg-[#d35400] cursor-pointer'
                    : 'bg-zinc-200 dark:bg-white/10 text-zinc-400 cursor-not-allowed'
                }`}
              >
                <FaPaperPlane size={12} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
