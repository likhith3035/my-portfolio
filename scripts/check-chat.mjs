import process from 'node:process';
import handler, { GROQ_KEY_NAMES, GEMINI_KEY_NAMES } from '../api/chat.js';

const build = process.argv.includes('--build');
if (build && (process.env.VERCEL_ENV !== 'production' ||
    !process.env.VERCEL_GIT_COMMIT_MESSAGE?.includes('[check-chat]') ||
    process.env.VERCEL_PROJECT_ID !== 'prj_akMmFVOy4odc5Jr8fG9ZN3WGGpvm')) {
  process.exit(0);
}
const names = [...GROQ_KEY_NAMES, 'NVIDIA_API_KEY', ...GEMINI_KEY_NAMES];
const keys = names.map(name => process.env[name]);
for (const name of names) delete process.env[name];
const seen = new Set();
for (const [i,name] of names.entries()) {
  if (!keys[i]?.trim()) {
    console.log(name, 'not configured');
    continue;
  }
  const value = keys[i].trim();
  if (seen.has(value)) console.log(name, 'duplicate credential');
  seen.add(value);
  process.env[name] = value;
  const res = {setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;}};
  await handler({method:'POST', headers:{}, body:{message:'Which mobile app did Likhith build for scanning documents? Answer with only the app name.'}},res);
  const ok = res.code === 200 && res.body?.provider === name.split('_')[0].toLowerCase() && /own\s?docs/i.test(res.body?.reply);
  console.log(name, ok ? 'Verified' : 'Check failed', res.code, res.body?.model || '');
  if (!ok && !build) process.exitCode = 1;
  delete process.env[name];
}
