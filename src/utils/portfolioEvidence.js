import { PROJECTS } from '../data/projects';
import { SKILL_CATEGORIES } from '../data/skills';
import { DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL, ACHIEVEMENTS } from '../data/experience';

const credentials = [DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL, ...ACHIEVEMENTS];
const aliases = {
  'Next.js': ['nextjs'], 'Node.js': ['nodejs'], React: ['reactjs', 'react.js'],
  'Tailwind CSS': ['tailwind'], 'Machine Learning': ['ML'], 'Artificial Intelligence': ['AI'],
  JavaScript: ['JS'],
  'RAG': ['retrieval augmented generation'], 'Vector DB': ['vector database', 'vector dbs'],
  'Go': ['Golang'], 'C++': ['cpp'], 'WebSockets': ['websocket'],
  'React Native': ['react-native'], Kubernetes: ['k8s'], AWS: ['amazon web services'],
};
const terms = [
  'React Native', 'Next.js', 'Node.js', 'React', 'RAG', 'Vector DB', 'Firebase', 'Netlify',
  'Android', 'Mobile', 'Web', 'Security', 'Cybersecurity', 'AI', 'C++', 'HTML', 'CSS',
  'AWS', 'Azure', 'Docker', 'Kubernetes', 'GraphQL', 'PostgreSQL', 'MySQL', 'Redis', 'Rust',
  'Swift', 'iOS', 'Flutter', 'Dart', 'Angular', 'Vue', 'Spring Boot', 'Django', 'GCP',
  'C#', '.NET', 'Ruby', 'PHP', 'Laravel', 'Scala', 'CI/CD', 'Figma', 'TensorFlow', 'PyTorch',
  'Express', 'Kafka', 'Jenkins', 'Terraform', 'Linux', 'Git', 'GitHub', 'TypeScript',
];
const labels = new Set([...terms,
  ...SKILL_CATEGORIES.flatMap(c => c.skills),
  ...PROJECTS.flatMap(p => p.stack), ...credentials.flatMap(c => c.skills),
]);
const normalize = s => s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu,' ').trim();
const has = (text, name) => (' ' + normalize(text) + ' ').includes(' ' + normalize(name) + ' ');
const variants = name => [name, ...(aliases[name] || [])];
function includesSkill(text, name) {
  if (name === 'React') text = text.replace(/react[ -]native/gi, '');
  if (name === 'Go') return /\bGo\b/.test(text) || /\bgolang\b/i.test(text) || text.trim() === 'go';
  return variants(name).some(v => has(text, v));
}

export const evidence = [...labels].map(name => ({
  name,
  projects: PROJECTS.filter(p => includesSkill([...p.stack, ...p.categories].join(' '), name) ||
    (name === 'Android' && ['owndocs','auramusic'].includes(p.id)) ||
    (name === 'HTML' && p.stack.includes('HTML5'))),
  credentials: credentials.filter(c => includesSkill(c.skills.join(' '), name)),
  category: SKILL_CATEGORIES.find(c => c.skills.some(s => includesSkill(s, name))),
}));
export const skills = evidence.filter(e => e.projects.length || e.credentials.length || e.category)
  .sort((a,b) => a.name.localeCompare(b.name));
export function matchRole(text) {
  const found = evidence.filter(e => includesSkill(text, e.name));
  return {
    matches: found.filter(e => skills.includes(e)),
    gaps: found.filter(e => !skills.includes(e)).map(e => e.name),
  };
}

export function mentionedProjects(text) {
  const compact = normalize(text).replaceAll(' ', '');
  return PROJECTS.filter(p => [p.id, p.title, ...(p.id === 'dept-ai' ? ['department ai'] : [])]
    .some(s => compact.includes(normalize(s).replaceAll(' ', ''))));
}

export const summary = 'Kami Likhith studies AI and Data Science at NBKRIST in Andhra Pradesh. He builds mobile apps, websites and browser extensions, with a focus on products people can use. His work includes AuraMusic, a music player with synced listening rooms, and OwnDocs, an offline document scanner and editor. His internships covered data science with AI at Datavalley India and cybersecurity at Supraja Technologies.';

export function portfolioReply(text) {
  const projects = mentionedProjects(text);
  const reply = { source: 'instant', followUps: [] };
  if (projects.length === 2 && /compare|versus|\bvs\b|differ/i.test(text)) {
    const [a,b] = projects;
    const shared = a.stack.filter(s => b.stack.includes(s));
    return { ...reply, topicId: 'compare', projects: projects.map(p => p.id),
      text: shared.length ? 'Both projects use ' + shared.join(', ') + '.' : 'These projects have different goals and technology stacks.' };
  }
  if (/\b(professional summary|summari[sz]e|quick overview|introduce likhith)\b/i.test(text))
    return { ...reply, topicId: 'summary', text: summary };
  if (!projects.length && !/\b(education|internship|interned|studying|degree|college)\b/i.test(text) && (/projects?|built|skills?|used|experience/i.test(text) || text.split(' ').length <= 2)) {
    const matches = matchRole(text).matches.filter(e => e.projects.length);
    if (matches.length === 1) {
      const {name, projects: related} = matches[0];
      return { ...reply, topicId: 'skills', projects: related.map(p => p.id),
        text: 'Projects featuring ' + name + ' include ' + related.map(p => p.title).join(', ') + '.' };
    }
  }
  if (projects.length === 1 && projects[0].id === 'dept-ai') {
    const p = projects[0];
    return { ...reply, topicId: p.id, text: p.shortDesc, projects: [p.id] };
  }
}
