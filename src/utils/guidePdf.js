// Render using the browser's font fallback so Telugu and Hindi keep their shaping.
function documentBlob(pages) {
  const chunks = [];
  const offsets = [0];
  let size = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
    chunks.push(bytes);
    size += bytes.length;
  }
  function object(value, stream) {
    offsets.push(size);
    append(offsets.length - 1 + ' 0 obj\n<< ' + value + (stream ? ' /Length ' + stream.length : '') + ' >>\n');
    if (stream) {
      append('stream\n');
      append(stream);
      append('\nendstream\n');
    }
    append('endobj\n');
  }
  append('%PDF-1.4\n');
  object('/Type /Catalog /Pages 2 0 R');
  object('/Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map((_,i) => (3+i*3) + ' 0 R').join(' ') + ']');
  pages.forEach((bytes,i) => {
    const n = 3+i*3;
    object('/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Image ' + (n+1) + ' 0 R >> >> /Contents ' + (n+2) + ' 0 R');
    object('/Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', bytes);
    object('', 'q 595 0 0 842 0 0 cm /Image Do Q');
  });
  const start = size;
  append('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  offsets.slice(1).forEach(n => append(String(n).padStart(10,'0') + ' 00000 n \n'));
  append('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
  return new Blob(chunks, {type:'application/pdf'});
}

export function downloadPdf(title, sections, filename) {
  const canvas = document.createElement('canvas');
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext('2d');
  ctx.scale(2,2);
  const pages = [];
  let y;
  function begin() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,595,842);
    ctx.fillStyle = '#cf611d';
    ctx.fillRect(45,43,35,3);
    ctx.fillStyle = '#17171b';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('Kami Likhith',45,80);
    ctx.font = '14px Arial';
    ctx.fillText(title,45,104);
    ctx.font = '10px Arial';
    ctx.fillText('devlikhith.vercel.app   /   kamilikhith@gmail.com',45,806);
    ctx.fillText(String(pages.length + 1),535,806);
    y = 138;
  }
  function finish() {
    const data = atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]);
    pages.push(Uint8Array.from(data,c => c.charCodeAt(0)));
  }
  function line(text, heading) {
    if (y > (heading ? 744 : 775)) { finish(); begin(); }
    ctx.font = heading ? 'bold 12px Arial' : '12px Arial';
    ctx.fillStyle = heading ? '#a84a13' : '#23252b';
    ctx.fillText(text,45,y);
    y += 19;
  }
  begin();
  for (const [heading, body] of sections) {
    line(heading,true);
    ctx.font = '12px Arial';
    for (const paragraph of body.split(/\n+/)) {
      let row = '';
      for (const word of paragraph.split(/\s+/)) {
        if (ctx.measureText(row + word).width > 500 && row) { line(row,false); row = ''; }
        for (const ch of word) {
          if (ctx.measureText(row + ch).width > 500) { line(row,false); row = ''; }
          row += ch;
        }
        row += ' ';
      }
      line(row,false);
    }
    y += 12;
  }
  finish();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(documentBlob(pages));
  link.download = filename + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
}
