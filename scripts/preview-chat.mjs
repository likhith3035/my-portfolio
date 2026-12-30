import { preview } from 'vite';
import handler from '../api/chat.js';

// Vite preview serves the production build. Adapt only this local route to the
// Vercel handler so provider credentials never need to enter the browser.
const server = await preview({
  preview: {host:'127.0.0.1', port:4188},
  plugins: [{
    name:'portfolio-chat-preview',
    configurePreviewServer(server) {
      server.middlewares.use('/api/chat', async (req,res) => {
        try {
          const chunks = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 32000) { res.writeHead(413); res.end(); return; }
            chunks.push(chunk);
          }
          req.body = Buffer.concat(chunks).toString('utf8');
          res.status = code => { res.statusCode = code; return res; };
          res.json = value => {
            res.setHeader('Content-Type','application/json');
            res.end(JSON.stringify(value));
          };
          await handler(req,res);
        } catch {
          if (!res.headersSent) res.writeHead(500);
          res.end();
        }
      });
    },
  }],
});
server.printUrls();
