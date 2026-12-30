import {
  FaCode,
  FaServer,
  FaShieldAlt,
  FaTools,
  FaRobot,
  FaLayerGroup,
} from 'react-icons/fa';

/* ─── Technical Skills (Compact Editorial Matrix) ─── */
export const SKILL_CATEGORIES = [
  {
    label: 'Languages',
    icon: <FaCode size={13} />,
    skills: ['Python', 'Kotlin', 'Java', 'C / C++', 'JavaScript', 'Go', 'SQL'],
  },
  {
    label: 'Mobile & Android',
    icon: <FaLayerGroup size={13} />,
    skills: ['Jetpack Compose', 'Compose Multiplatform', 'Media3 / ExoPlayer', 'App Links', 'Audio DSP'],
  },
  {
    label: 'Web & Full-Stack',
    icon: <FaServer size={13} />,
    skills: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Node.js', 'PWA'],
  },
  {
    label: 'AI & Data Science',
    icon: <FaRobot size={13} />,
    skills: ['RAG Systems', 'LangChain', 'Vector DBs', 'Sarvam AI', 'scikit-learn'],
  },
  {
    label: 'Cybersecurity',
    icon: <FaShieldAlt size={13} />,
    skills: ['Metasploit', 'AES-256', 'Penetration Testing', 'Network Security', 'Ethical Hacking'],
  },
  {
    label: 'Cloud & Tooling',
    icon: <FaTools size={13} />,
    skills: ['Firebase', 'Supabase', 'Git & GitHub', 'Vercel', 'Netlify'],
  },
];
