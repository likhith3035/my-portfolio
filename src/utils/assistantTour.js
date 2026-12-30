const steps = [
  {
    question: 'Give me a quick tour of Likhith’s work.',
    id: 'auramusic',
    text: 'I’d start with AuraMusic. Likhith built it so friends can listen to the same song in sync, even when they’re apart. It runs on Android, desktop and Android TV, and has passed 150 downloads.',
    next: 'Next · OwnDocs',
  },
  {
    question: 'What problem does OwnDocs solve?',
    id: 'owndocs',
    text: 'Ever had a form reject a PDF because it was a few kilobytes too large? With OwnDocs, you can scan a document and choose a target file size. Likhith built it to do that on your phone, without uploading your papers.',
    next: 'Next · Client work',
  },
  {
    question: 'Show me an example of his client work.',
    id: 'svcare',
    text: 'For SV Care Diagnostics, Likhith built a site where patients can find a test and book home sample collection in Telugu or English. It’s a good example of how he designs around the people using a product.',
  },
];

export const tourStart = steps[0].question;

export function tourReply(question) {
  const index = steps.findIndex(step => step.question === question);
  if (index === -1) return null;
  const step = steps[index];
  return {
    source: 'instant',
    topicId: step.id,
    projects: [step.id],
    tourStep: index + 1,
    text: step.text,
    followUps: step.next ? [
      { label: step.next, q: steps[index+1].question },
      { label: 'How it works', q: 'More details' },
    ] : [
      { label: 'Internships', q: 'Where has Likhith interned?' },
      { label: 'Availability', q: 'Is Likhith available for work?' },
    ],
    actions: step.next ? [] : [
      { type: 'contact', label: 'Contact Likhith' },
      { type: 'resume', label: 'View résumé' },
    ],
  };
}
