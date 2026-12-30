import { createContext } from 'react';
import { PROJECTS } from './projects';

export const GuideContext = createContext(null);

export const availability = [
  ['Internships', 'Open'], ['Freelance projects', 'Open'],
  ['Collaborations', 'Ask about scope'], ['Full-time roles', 'Confirm start date'],
];

// The final field describes a shipped capability or a documented outcome.
export const cases = {
  auramusic: ['Listening together across devices', 'Keep two players in sync despite network delays.', 'Shared rooms use a Go backend and WebSockets to coordinate playback.', '150+ downloads across Android, desktop and TV.', 'audio music player dj streaming sync rooms multiplayer cross platform'],
  owndocs: ['Submitting documents with strict size limits', 'Scan and compress files without uploading private documents.', 'CameraX and ML Kit support on-device scanning. A PDF compressor targets a chosen file size.', 'An offline Android workflow for scans, PDFs and Word documents.', 'offline privacy mobile android application documents pdf scan scanner compression ocr camera'],
  campusiq: ['Spotting students who need support', 'Make patterns in attendance and grades visible to staff.', 'The dashboard groups student records with K-Means and visualizes risk.', 'Staff can review risk groups and export reports.', 'education college analytics dashboard retention reports grades machine learning'],
  studenthub: ['Campus resources spread across channels', 'Make notes and opportunities accessible in a short build sprint.', 'A progressive web app combines shared resources with a voice interface.', 'Built in 36 hours and selected as a HackPrix national finalist.', 'education student campus resources voice notes sharing pwa'],
  svcare: ['Arranging diagnostic tests from home', 'Support patients who prefer Telugu or English.', 'A bilingual test directory connects patients to home sample booking.', 'A production website for SV Care Diagnostics.', 'healthcare medical clinic diagnostic patients bookings appointments scheduling bilingual local business'],
  'secure-vault': ['Protecting folders on a shared computer', 'Keep file contents and filenames private.', 'A desktop interface combines folder encryption and email verification.', 'Local folder protection with an OTP workflow.', 'desktop security secure files folder encryption privacy otp'],
  'incog-talkk': ['Conversations without registration', 'Connect participants without retaining a permanent chat log.', 'WebSockets coordinate peer-to-peer chat rooms.', 'Visitors can chat without creating an account.', 'messaging anonymous chat peer realtime real time websocket'],
  'kiosk-vision': ['Accessible self-service shopping', 'Support shoppers who cannot rely on a touchscreen.', 'The kiosk accepts speech, scanned lists and hand gestures.', 'Multiple ways to enter a shopping list, including offline use.', 'retail ecommerce shopping store kiosk gestures accessibility accessible offline vision speech ocr'],
  'dept-ai': ['Finding answers in department documents', 'Retrieve relevant content across circulars and syllabi.', 'A LangChain pipeline searches vector representations of documents.', 'Students can ask questions about academic material.', 'documents chatbot assistant rag knowledge search retrieval question answering education'],
  'hostel-portal': ['Coordinating student accommodation', 'Keep residents and staff aligned as room and service details change.', 'A React portal synchronizes records through Firebase.', 'One place for room allocations, dining schedules and maintenance requests.', 'housing property accommodation maintenance hostel management rooms requests'],
};

export const roles = {
  'Mobile developer': ['auramusic', 'owndocs'],
  'Full-stack developer': ['studenthub', 'svcare'],
  'Forward deployed engineer': ['svcare', 'kiosk-vision'],
  'AI and data science': ['dept-ai', 'campusiq'],
  'Cybersecurity': ['secure-vault', 'incog-talkk'],
};

export const byId = id => PROJECTS.find(p => p.id === id);
export function projectIds(list) {
  return Array.isArray(list) ? [...new Set(list.filter(id => typeof id === 'string' && byId(id)))] : [];
}
export function sharedIds() {
  if (typeof window === 'undefined') return [];
  const input = new URLSearchParams(window.location.search).get('work');
  return projectIds(input?.slice(0,300).split(','));
}

export function recommend(text) {
  const words = [...new Set(text.toLowerCase().match(/[a-z0-9]+/g) || [])]
    .filter(w => w.length > 2 && !['and','the','for','with','app','build','want','need','our','can','that','from','using','are','like','have'].includes(w));
  return PROJECTS.map(p => {
    const terms = (cases[p.id][4] + ' ' + p.stack.join(' ') + ' ' + p.categories.join(' ')).toLowerCase().split(/[^a-z0-9]+/);
    const hits = words.filter(w => terms.includes(w) || terms.includes(w.replace(/s$/, '')) || terms.includes(w + 's'));
    return { p, hits };
  }).filter(row => row.hits.length).sort((a,b) => b.hits.length - a.hits.length).slice(0,3);
}
