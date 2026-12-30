import { useState } from 'react';
import { FiBookmark, FiThumbsDown, FiThumbsUp, FiDownload, FiRotateCcw } from 'react-icons/fi';
import { downloadPdf } from '../utils/guidePdf';

export function MessageTools({ msg, update }) {
  return <>
    <button aria-label={msg.saved ? 'Remove bookmark' : 'Bookmark answer'} aria-pressed={!!msg.saved}
      onClick={() => update({saved: !msg.saved})}><FiBookmark /></button>
    {['Helpful','Unhelpful'].map((label,i) =>
      <button key={label} aria-label={label} aria-pressed={msg.rating === label} title={label + ' · saved in this tab'}
        onClick={() => update({rating: msg.rating === label ? null : label})}>
        {i ? <FiThumbsDown /> : <FiThumbsUp />}
      </button>)}
  </>;
}

export default function ChatOptions({ messages, language, depth, setLanguage, setDepth, reset, jump }) {
  const [query, setQuery] = useState('');
  const [onlySaved,setOnlySaved] = useState(false);
  const results = messages.map((m,i) => ({...m,i})).filter(m =>
    (!onlySaved || m.saved) && m.text.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="ce-body cg-options">
    <h4>Conversation options</h4>
    <div className="ce-pair">
      <label>Reply language<select value={language} onChange={e => setLanguage(e.target.value)}>
        {['English','Telugu','Hindi'].map(v => <option key={v}>{v}</option>)}
      </select></label>
      <label>Answer depth<select value={depth} onChange={e => setDepth(e.target.value)}>
        {['Brief','Detailed','Technical'].map(v => <option key={v}>{v}</option>)}
      </select></label>
    </div>
    <p>Applies to new replies. Saved answers are in English when the service is unavailable.</p>
    <input type="search" placeholder="Search conversation…" aria-label="Search conversation" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="ce-links">
      <button aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}><FiBookmark /> {onlySaved ? 'Show all' : 'Bookmarks'}</button>
      <button disabled={!messages.length} onClick={() => downloadPdf('Portfolio conversation', messages.map(m => [m.from === 'bot' ? 'Portfolio guide' : 'Visitor', m.text]),'Likhith-conversation')}><FiDownload /> Download PDF</button>
    </div>
    {(query || onlySaved) && (!results.length ? <p>No matching messages.</p> : results.map(m =>
      <button key={m.i} className="cg-hit" onClick={() => jump(m.i)}>{m.text.slice(0,120)}</button>))}
    <p>Ctrl or ⌘ + / opens options. Ctrl or ⌘ + Enter expands the window. Esc closes it.</p>
    <p>Questions and recent context may go to a reply provider. Keep private details out of chat. Ratings, bookmarks and drafts stay in this tab with the last ten exchanges.</p>
    <button className="ce-menu" onClick={reset}><FiRotateCcw /> Reset chat</button>
  </div>;
}
