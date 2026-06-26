import express from 'express';
import { renderCatalog } from './ssr/ssr-entry.js';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/render', (req, res) => {
  try {
    const props = req.body?.props ?? req.body;
    const html = renderCatalog(props);
    res.json({ html });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'SSR render failed';
    res.status(500).json({ error: message });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const port = Number(process.env.SSR_PORT ?? 3001);
app.listen(port, '0.0.0.0', () => {
  console.log(`React SSR server listening on :${port}`);
});
