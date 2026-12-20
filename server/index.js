import express from 'express';
import helmet from 'helmet';
import { CopilotClient } from '@github/copilot-sdk';
import { createLimiter } from './limits.js';

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const maxPrompt = Number(process.env.MAX_PROMPT_CHARS || 1800);
const limits = createLimiter({
  perHour: Number(process.env.MAX_REQUESTS_PER_HOUR || 12),
  total: Number(process.env.MAX_REQUESTS_PER_PROCESS || 100),
  concurrent: Number(process.env.MAX_CONCURRENT_REQUESTS || 2),
});

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: { 'default-src': ["'self'"], 'script-src': ["'self'"], 'style-src': ["'self'"], 'img-src': ["'self'", 'data:'], 'connect-src': ["'self'"], 'font-src': ["'self'"], 'object-src': ["'none'"] } } }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static('public'));

let client;
async function getClient() {
  if (!client) {
    const next = new CopilotClient();
    try { await next.start(); client = next; }
    catch (error) { client = undefined; throw error; }
  }
  return client;
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', authenticated: 'not-checked' }));
app.post('/api/chat', async (req, res) => {
  const prompt = req.body?.prompt;
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > maxPrompt) {
    return res.status(400).json({ error: `Escreva uma pergunta de até ${maxPrompt} caracteres.` });
  }

  // This sample is designed for local development. Do not expose it publicly without
  // authentication, a persistent distributed quota and user-level billing controls.
  const slot = limits.tryAcquire(req.ip || 'local');
  if (!slot.ok) return res.status(slot.status).json({ error: slot.error });

  let session;
  try {
    const sdk = await getClient();
    session = await sdk.createSession({
      model: 'auto',
      // Tool permissions are intentionally not approved. This is a text chatbot.
      onPermissionRequest: async () => ({ kind: 'denied-interactively-by-user' }),
      hooks: { onPreToolUse: async () => ({ permissionDecision: 'deny', permissionDecisionReason: 'Text-only assistant.' }) },
      systemMessage: { mode: 'append', content: 'Responda em português do Brasil. Seja objetivo e honesto. Você é um chatbot, não um mecanismo de busca web. Nunca alegue ter pesquisado na internet se não tiver uma ferramenta autorizada.' },
    });
    const result = await session.sendAndWait({ prompt: prompt.trim() }, 60_000);
    const answer = result?.data?.content;
    if (!answer || typeof answer !== 'string') throw new Error('Resposta vazia do modelo');
    return res.json({ answer });
  } catch (error) {
    console.error('Copilot request failed:', error?.message || 'Unknown error');
    return res.status(502).json({ error: 'Falha na comunicação com o GitHub Copilot. Verifique a autenticação do SDK/CLI e os limites da sua conta.' });
  } finally {
    if (session) {
      try { await session.destroy(); } catch (error) { console.error('Failed to destroy Copilot session', error?.message); }
    }
    slot.release();
  }
});

const server = app.listen(port, host, () => {
  console.log(`Copilot Search running at http://${host}:${port}`);
  console.log('Only local use is enabled by default; do not expose an unauthenticated server.');
});

async function shutdown() {
  server.close();
  if (client) await client.stop().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
