import process from 'node:process';
import handler, { GROQ_KEY_NAMES } from '../api/chat.js';

const names = [...GROQ_KEY_NAMES, 'NVIDIA_API_KEY', 'GEMINI_API_KEY'];
const keys = names.map(name => process.env[name]);
for (const name of names) delete process.env[name];
for (const [i,name] of names.entries()) {
  if (!keys[i]?.trim()) {
    console.log(name, 'not configured');
    continue;
  }
  process.env[name] = keys[i];
  const res = {setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;}};
  await handler({method:'POST', headers:{}, body:{message:'Which mobile app did Likhith build for scanning documents? Answer with only the app name.'}},res);
  const ok = res.code === 200 && res.body?.provider === name.split('_')[0].toLowerCase() && /own\s?docs/i.test(res.body?.reply);
  console.log(name, ok ? 'Verified' : 'Check failed', res.code, res.body?.model || '');
  if (!ok) process.exitCode = 1;
  delete process.env[name];
}
