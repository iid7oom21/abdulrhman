#!/usr/bin/env node
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createVisitorAssistant, visitorAssistantFromEnv} from '../../server/ai-dialogue/src/visitor-assistant.js';
import {createCaseInterrogator, caseInterrogateFromEnv} from '../../server/ai-dialogue/src/case-interrogate.js';

// Visitor-only service: no public export, case pack, checkpoint key, disk or preview sessions.
// The explicit provider argument exists for in-process stub tests; production uses env-only provider credentials.
export function createVisitorOnlyServer({env = process.env, provider = undefined, caseProvider = undefined} = {}) {
  const configuration = visitorAssistantFromEnv(env);
  const visitor = createVisitorAssistant({...configuration, ...(provider ? {provider} : {})});
  const caseConfiguration = caseInterrogateFromEnv(env);
  const caseInterrogator = createCaseInterrogator({...caseConfiguration, ...(caseProvider ? {provider: caseProvider} : {})});
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    const json = (status, data) => {
      if (res.destroyed || res.writableEnded) return;
      res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
      res.end(JSON.stringify(data));
    };
    try {
      const raw = (req.url || '').split('?')[0];
      if (!['/healthz', '/api/visitor/status', '/api/visitor/chat',
        '/api/case/interrogate/status', '/api/case/interrogate'].includes(raw)) return json(404, {error: 'not_found'});
      const url = new URL(req.url, 'http://visitor.local');
      if (url.pathname === '/healthz') {
        if (req.method !== 'GET' || url.search) return json(404, {error: 'not_found'});
        return json(200, {status: 'ok'}); // Liveness only, not a claim of provider availability.
      }
      if (await visitor.handle(req, res, url)) return;
      if (await caseInterrogator.handle(req, res, url)) return;
      json(404, {error: 'not_found'});
    } catch { json(500, {error: 'visitor_unavailable'}); }
  });
  server.on('close', () => { visitor.close(); caseInterrogator.close(); });
  server.headersTimeout = 10000;
  server.requestTimeout = 10000;
  return server;
}
export async function startVisitorOnlyServer(options = {}) {
  const env = options.env || process.env;
  const portText = env.PORT ?? '10000';
  if (typeof portText !== 'string' || !/^\d+$/u.test(portText) || Number(portText) < 1 || Number(portText) > 65535) {
    throw new Error('visitor_startup_invalid');
  }
  const server = createVisitorOnlyServer(options), port = Number(portText), host = '0.0.0.0';
  await new Promise((resolve, reject) => {
    const failed = () => reject(new Error('visitor_listen_failed'));
    server.once('error', failed);
    server.listen(port, host, () => { server.off('error', failed); resolve(); });
  });
  return {server, host, port};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const {server, port} = await startVisitorOnlyServer();
    console.log(`RAVEN visitor-only service listening on port ${port}; assistant env opt-in; no written case or durable budgets.`);
    const close = () => { server.closeAllConnections(); server.close(() => process.exit(0)); };
    process.once('SIGINT', close); process.once('SIGTERM', close);
  } catch {
    console.error('RAVEN visitor-only startup failed.');
    process.exitCode = 1;
  }
}
