const http = require('http');
const https = require('https');
const tls = require('tls');
const dns = require('dns').promises;
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-5.1';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error('Request too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function normalizeUrl(input) {
  let value = String(input || '').trim();
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  return new URL(value);
}

function analyzeUrlStructure(urlObj) {
  const hostname = urlObj.hostname.toLowerCase();
  const full = urlObj.href.toLowerCase();
  const dangerKeywords = ['paypal', 'chase', 'bank', 'verify', 'update', 'signin', 'support', 'alert', 'account', 'gift', 'free', 'malware', 'kyc', 'upi', 'wallet', 'refund'];
  const suspiciousExtensions = ['.exe', '.dmg', '.pkg', '.apk', '.bat', '.sh', '.zip', '.scr'];
  const findings = [];
  let risk = 0;

  if (urlObj.protocol !== 'https:') {
    risk += 25;
    findings.push({ label: 'No HTTPS', severity: 'high', detail: 'The link does not use encrypted HTTPS transport.' });
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    risk += 45;
    findings.push({ label: 'Direct IP host', severity: 'high', detail: 'Phishing and malware links often hide behind raw IP addresses.' });
  }

  const hitKeywords = dangerKeywords.filter(word => hostname.includes(word) || urlObj.pathname.toLowerCase().includes(word));
  if (hitKeywords.length) {
    risk += Math.min(45, hitKeywords.length * 15);
    findings.push({ label: 'Phishing keywords', severity: 'medium', detail: `Matched: ${hitKeywords.join(', ')}` });
  }

  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    risk += 20;
    findings.push({ label: 'Hyphen-heavy domain', severity: 'medium', detail: 'Multiple hyphens are common in fake support and login domains.' });
  }

  const binary = suspiciousExtensions.find(ext => full.endsWith(ext) || full.includes(`${ext}?`));
  if (binary) {
    risk += 45;
    findings.push({ label: 'Executable/archive payload', severity: 'high', detail: `The URL points to a suspicious file type: ${binary}` });
  }

  if (hostname.length > 45) {
    risk += 10;
    findings.push({ label: 'Long hostname', severity: 'low', detail: 'Very long hostnames can hide the real registrable domain.' });
  }

  return { risk: Math.min(100, risk), findings };
}

async function lookupDns(hostname) {
  try {
    const records = await dns.lookup(hostname, { all: true });
    return { ok: true, addresses: records.map(r => r.address) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

async function inspectTls(hostname) {
  return new Promise(resolve => {
    const socket = tls.connect({
      host: hostname,
      port: 443,
      servername: hostname,
      timeout: 4500,
      rejectUnauthorized: false,
    }, () => {
      const cert = socket.getPeerCertificate();
      const authorized = socket.authorized;
      const validTo = cert && cert.valid_to ? new Date(cert.valid_to) : null;
      socket.end();
      resolve({
        ok: Boolean(cert && cert.subject),
        authorized,
        issuer: cert?.issuer?.O || cert?.issuer?.CN || 'Unknown issuer',
        subject: cert?.subject?.CN || hostname,
        validTo: validTo ? validTo.toISOString() : null,
        daysRemaining: validTo ? Math.ceil((validTo.getTime() - Date.now()) / 86400000) : null,
      });
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ ok: false, error: 'TLS check timed out' });
    });
    socket.on('error', error => resolve({ ok: false, error: error.message }));
  });
}

async function fetchHead(urlObj) {
  const lib = urlObj.protocol === 'https:' ? https : http;
  return new Promise(resolve => {
    const req = lib.request(urlObj, { method: 'HEAD', timeout: 5000, headers: { 'User-Agent': 'MobiArmour-Web-Security-Hub/1.0' } }, res => {
      resolve({
        ok: true,
        statusCode: res.statusCode,
        location: res.headers.location || null,
        server: res.headers.server || null,
        contentType: res.headers['content-type'] || null,
      });
      res.resume();
    });
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, error: 'HTTP check timed out' });
    });
    req.on('error', error => resolve({ ok: false, error: error.message }));
    req.end();
  });
}

async function fetchRegistration(hostname) {
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(hostname)}`, {
      headers: { 'User-Agent': 'MobiArmour-Web-Security-Hub/1.0' },
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) return { ok: false, error: `RDAP status ${response.status}` };
    const data = await response.json();
    const registrationEvent = (data.events || []).find(event => ['registration', 'registered'].includes(event.eventAction));
    const updatedEvent = (data.events || []).find(event => event.eventAction === 'last changed');
    const registeredAt = registrationEvent?.eventDate || null;
    return {
      ok: true,
      registrar: data.registrar || data.entities?.[0]?.vcardArray?.[1]?.find(row => row[0] === 'fn')?.[3] || 'Unknown registrar',
      registeredAt,
      updatedAt: updatedEvent?.eventDate || null,
      ageDays: registeredAt ? Math.floor((Date.now() - new Date(registeredAt).getTime()) / 86400000) : null,
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

function buildFixes(scan) {
  const fixes = [];
  if (scan.riskScore >= 70) {
    fixes.push('Do not open the link. If you already opened it, close the page and clear browser downloads.');
  }
  if (scan.url.protocol !== 'https:') fixes.push('Use the official HTTPS website by typing the address manually.');
  if (scan.structure.findings.some(f => f.label.includes('Phishing'))) fixes.push('Never enter passwords, OTPs, card details, or KYC information on this domain.');
  if (scan.structure.findings.some(f => f.label.includes('payload'))) fixes.push('Delete any downloaded file and scan the device with trusted security software.');
  if (scan.tls.ok && scan.tls.daysRemaining !== null && scan.tls.daysRemaining < 15) fixes.push('Treat the site carefully: the TLS certificate is close to expiry.');
  if (!scan.dns.ok) fixes.push('The domain did not resolve. It may be inactive, blocked, or typed incorrectly.');
  fixes.push('Verify through the official app, saved bookmark, or customer-care number from the company website.');
  return Array.from(new Set(fixes));
}

function fallbackAdvisor(kind, payload) {
  if (kind === 'url') {
    const status = payload.riskScore >= 70 ? 'Critical' : payload.riskScore >= 35 ? 'Suspicious' : 'Low risk';
    return `${status} finding. Main evidence: ${payload.evidence.join('; ') || 'no major structural red flags'}. Recommended action: ${payload.fixes.join(' ')}`;
  }
  const status = payload.risk >= 70 ? 'High scam probability' : payload.risk >= 35 ? 'Suspicious message' : 'Low-risk message pattern';
  return `${status}. Indicators: ${payload.hits.map(h => h.label).join(', ') || 'none'}. Action: stop, verify independently, never share OTPs, and do not approve payment requests under pressure.`;
}

async function llmAdvisor(kind, payload) {
  if (!process.env.OPENAI_API_KEY) {
    return { mode: 'local-rules', text: fallbackAdvisor(kind, payload) };
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        max_output_tokens: 260,
        instructions: 'You are a cybersecurity assistant for a MobiArmour-style web app. Be concise, practical, and do not claim certainty beyond the evidence. Always include what to do next.',
        input: `Analyze this ${kind} security result and explain the threat, evidence, and remediation in plain language:\n${JSON.stringify(payload, null, 2)}`,
      }),
    });
    if (!response.ok) throw new Error(`OpenAI status ${response.status}`);
    const data = await response.json();
    const text = data.output_text || (data.output || []).flatMap(item => item.content || []).map(part => part.text).filter(Boolean).join('\n');
    return { mode: `openai:${OPENAI_MODEL}`, text: text || fallbackAdvisor(kind, payload) };
  } catch (error) {
    return { mode: 'local-rules-fallback', text: fallbackAdvisor(kind, payload), error: error.message };
  }
}

async function scanUrl(input) {
  const url = normalizeUrl(input);
  const [dnsResult, tlsResult, httpResult, registration] = await Promise.all([
    lookupDns(url.hostname),
    url.protocol === 'https:' ? inspectTls(url.hostname) : Promise.resolve({ ok: false, error: 'HTTP URL has no TLS certificate' }),
    fetchHead(url),
    fetchRegistration(url.hostname),
  ]);
  const structure = analyzeUrlStructure(url);
  let riskScore = structure.risk;
  if (!dnsResult.ok) riskScore += 20;
  if (tlsResult.ok && tlsResult.authorized === false) riskScore += 15;
  if (registration.ok && registration.ageDays !== null && registration.ageDays < 30) riskScore += 25;
  if (httpResult.ok && [301, 302, 307, 308].includes(httpResult.statusCode)) riskScore += 5;
  riskScore = Math.min(100, riskScore);

  const evidence = [
    ...structure.findings.map(f => `${f.label}: ${f.detail}`),
    dnsResult.ok ? `DNS resolved to ${dnsResult.addresses.slice(0, 3).join(', ')}` : `DNS failed: ${dnsResult.error}`,
    tlsResult.ok ? `TLS certificate: ${tlsResult.issuer}, valid to ${tlsResult.validTo || 'unknown'}` : `TLS unavailable: ${tlsResult.error}`,
    registration.ok && registration.registeredAt ? `Registration date: ${registration.registeredAt}` : `Registration lookup unavailable: ${registration.error || 'no date'}`,
    httpResult.ok ? `HTTP status: ${httpResult.statusCode}` : `HTTP check failed: ${httpResult.error}`,
  ];
  const scan = { url, dns: dnsResult, tls: tlsResult, http: httpResult, registration, structure, riskScore, evidence };
  scan.fixes = buildFixes(scan);
  scan.advisor = await llmAdvisor('url', {
    url: url.href,
    riskScore,
    evidence,
    fixes: scan.fixes,
  });
  return scan;
}

function analyzeScamMessage(message) {
  const checks = [
    { label: 'Urgency pressure', regex: /urgent|immediately|tonight|blocked|suspended|expire|last chance|now/i, score: 20, fix: 'Pause and verify through an official channel.' },
    { label: 'OTP or credential request', regex: /otp|password|pin|cvv|card|login|verification code/i, score: 30, fix: 'Never share OTPs, passwords, PINs, or CVV values.' },
    { label: 'Payment pressure', regex: /upi|pay|transfer|wallet|crypto|investment|refund|collect|rs\.?|₹/i, score: 25, fix: 'Reject unknown collect requests and verify payment recipients.' },
    { label: 'Impersonation language', regex: /bank|police|customs|electricity|courier|dhl|family|mum|dad|support|kyc/i, score: 20, fix: 'Call back using a saved official number.' },
    { label: 'Suspicious link/app install', regex: /https?:\/\/|bit\.ly|tinyurl|\.xyz|\.top|apk|anydesk|teamviewer|install/i, score: 30, fix: 'Do not open links or install remote access apps from messages.' },
    { label: 'Secrecy instruction', regex: /do not call|don't call|keep.*secret|confidential|alone/i, score: 15, fix: 'Treat secrecy instructions as a major social-engineering signal.' },
  ];
  const hits = checks.filter(check => check.regex.test(message));
  const risk = Math.min(100, hits.reduce((sum, hit) => sum + hit.score, 0));
  const fixes = Array.from(new Set(hits.map(hit => hit.fix).concat(['Preserve screenshots and report the scam if money or credentials were requested.'])));
  return { risk, hits: hits.map(({ label, fix, score }) => ({ label, fix, score })), fixes };
}

function analyzeOsint(value) {
  const handle = String(value || '').trim();
  const lower = handle.toLowerCase();
  const signals = [];
  if (/(19|20)\d{2}/.test(lower)) signals.push({ label: 'Birth-year or batch-year clue', severity: 'high', fix: 'Remove years from public handles and bios.' });
  if (/\d{6,}/.test(lower)) signals.push({ label: 'Phone/roll-number shaped clue', severity: 'high', fix: 'Avoid long personal numbers in usernames.' });
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lower)) signals.push({ label: 'Email exposed directly', severity: 'medium', fix: 'Use aliases for public signups and enable MFA.' });
  if (lower.split(/[._-]/).filter(Boolean).length > 1) signals.push({ label: 'Reusable alias tokens', severity: 'medium', fix: 'Separate usernames across banking, social, and developer accounts.' });
  if (!signals.length) signals.push({ label: 'Low obvious exposure', severity: 'low', fix: 'Still search your handle periodically and keep profiles private.' });
  return { handle, signals, risk: signals.some(s => s.severity === 'high') ? 75 : signals.some(s => s.severity === 'medium') ? 45 : 15 };
}

async function routeApi(req, res, pathname) {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });
  const body = req.method === 'POST' ? JSON.parse((await readBody(req)) || '{}') : {};

  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      realtime: true,
      llm: process.env.OPENAI_API_KEY ? `OpenAI ${OPENAI_MODEL}` : 'local rules fallback',
      features: ['URL scan', 'DNS', 'TLS', 'HTTP HEAD', 'RDAP registration', 'Scam analysis', 'OSINT signals'],
    });
  }

  if (pathname === '/api/scan-url') {
    try {
      const result = await scanUrl(body.url);
      return sendJson(res, 200, { ok: true, result });
    } catch (error) {
      return sendJson(res, 400, { ok: false, error: error.message });
    }
  }

  if (pathname === '/api/analyze-scam') {
    const local = analyzeScamMessage(String(body.message || ''));
    const advisor = await llmAdvisor('scam message', local);
    return sendJson(res, 200, { ok: true, result: { ...local, advisor } });
  }

  if (pathname === '/api/osint') {
    return sendJson(res, 200, { ok: true, result: analyzeOsint(body.query) });
  }

  return sendJson(res, 404, { ok: false, error: 'Unknown API route' });
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(ROOT, safePath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      await routeApi(req, res, url.pathname);
      return;
    }
    serveStatic(req, res, url.pathname);
  } catch (error) {
    sendJson(res, 500, { ok: false, error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`MobiArmour real-time website running at http://localhost:${PORT}`);
  console.log(process.env.OPENAI_API_KEY ? `LLM advisor: OpenAI ${OPENAI_MODEL}` : 'LLM advisor: local fallback (set OPENAI_API_KEY for OpenAI Responses API)');
});
