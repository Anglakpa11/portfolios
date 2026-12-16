import { validateContactPayload } from './validation.js';
import { sendContactEmail } from './emailService.js';

const MAX_BODY_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;

const defaultRateBuckets = new Map();

function checkRateLimit(buckets, clientKey, now = Date.now()) {
  const recent = (buckets.get(clientKey) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    buckets.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  buckets.set(clientKey, recent);
  return true;
}

function sendJson(res, statusCode, data, headers = {}) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    for (const [k, v] of Object.entries(headers)) {
      res.setHeader(k, v);
    }
    return res.status(statusCode).json(data);
  }

  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  res.end(JSON.stringify(data));
}

function readRequestBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return Promise.resolve(req.body);
    }
    return Promise.resolve(req.body);
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const err = new Error('Request payload too large.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', reject);
  });
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function createContactHandler({
  env = process.env,
  sendEmailImpl = sendContactEmail,
  rateBuckets = defaultRateBuckets,
} = {}) {
  return async function handleContactRequest(req, res) {
    const allowedOrigin = env.ALLOWED_ORIGIN || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (req.method === 'OPTIONS') {
      if (typeof res.writeHead === 'function') {
        res.writeHead(204, corsHeaders);
        return res.end();
      }
      for (const [k, v] of Object.entries(corsHeaders)) {
        res.setHeader(k, v);
      }
      return res.status(204).end();
    }

    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed.' }, corsHeaders);
    }

    const clientIp = getClientIp(req);
    if (!checkRateLimit(rateBuckets, clientIp)) {
      return sendJson(
        res,
        429,
        { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' },
        corsHeaders
      );
    }

    let rawBody;
    try {
      rawBody = await readRequestBody(req);
    } catch (err) {
      return sendJson(
        res,
        err.statusCode || 400,
        { ok: false, error: err.message || 'Invalid request body.' },
        corsHeaders
      );
    }

    let parsed;
    if (typeof rawBody === 'string') {
      try {
        parsed = JSON.parse(rawBody || '{}');
      } catch {
        return sendJson(res, 400, { ok: false, error: 'Invalid JSON payload.' }, corsHeaders);
      }
    } else {
      parsed = rawBody;
    }

    const { valid, errors, sanitized } = validateContactPayload(parsed);
    if (!valid) {
      return sendJson(
        res,
        400,
        { ok: false, error: 'Please check the highlighted fields and try again.', errors },
        corsHeaders
      );
    }

    try {
      const result = await sendEmailImpl(sanitized, { env });
      if (result?.messageId) {
        console.info(`[contact-api] Sent via ${result.provider}: ${result.messageId}`);
      }
      return sendJson(
        res,
        200,
        {
          ok: true,
          message: "Your message has been sent successfully. I'll get back to you soon!",
        },
        corsHeaders
      );
    } catch (err) {
      const status = err.statusCode === 503 ? 503 : 500;
      const clientMessage =
        status === 503
          ? 'Email service is currently unavailable. Please try again later.'
          : 'Failed to send your message. Please try again later.';
      console.error('[contact-api]', err.message);
      return sendJson(res, status, { ok: false, error: clientMessage }, corsHeaders);
    }
  };
}
