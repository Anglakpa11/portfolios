import net from 'node:net';
import tls from 'node:tls';
import crypto from 'node:crypto';

export function extractEmailAddress(value) {
  if (!value) return '';
  const match = /<([^<>]+)>/.exec(value);
  return (match ? match[1] : value).trim();
}

function readSmtpResponse(socket, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('SMTP connection timed out waiting for server response.'));
    }, timeoutMs);

    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      if (!buffer.endsWith('\n')) {
        return;
      }

      const lines = buffer.split(/\r?\n/).filter(Boolean);
      if (lines.length === 0) return;

      const lastLine = lines[lines.length - 1];
      const match = /^(\d{3})([ -])/.exec(lastLine);
      if (match && match[2] === ' ') {
        cleanup();
        resolve({ code: Number(match[1]), message: buffer.trim() });
      }
    };

    const onError = (err) => {
      cleanup();
      reject(err);
    };

    const onClose = () => {
      cleanup();
      reject(new Error('SMTP socket closed unexpectedly.'));
    };

    function cleanup() {
      clearTimeout(timer);
      socket.off('data', onData);
      socket.off('error', onError);
      socket.off('close', onClose);
    }

    socket.on('data', onData);
    socket.on('error', onError);
    socket.on('close', onClose);
  });
}

async function sendCommand(socket, command, expectedCodes) {
  if (command !== null) {
    socket.write(`${command}\r\n`);
  }
  const response = await readSmtpResponse(socket);
  if (!expectedCodes.includes(response.code)) {
    throw new Error(`SMTP error (${response.code}): ${response.message}`);
  }
  return response;
}

function encodeBase64Lines(content) {
  const b64 = Buffer.from(content, 'utf8').toString('base64');
  return b64.match(/.{1,76}/g)?.join('\r\n') || '';
}

function dotStuff(rawBody) {
  return rawBody
    .replace(/\r?\n/g, '\r\n')
    .split('\r\n')
    .map((line) => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');
}

function upgradeToTls(socket, host, rejectUnauthorized = true) {
  return new Promise((resolve, reject) => {
    const tlsSocket = tls.connect(
      {
        socket,
        servername: host,
        rejectUnauthorized,
      },
      () => resolve(tlsSocket)
    );
    tlsSocket.once('error', reject);
  });
}

function connectSocket({ host, port, secure, rejectUnauthorized = true }) {
  return new Promise((resolve, reject) => {
    const onError = (err) => reject(err);
    if (secure) {
      const sock = tls.connect(
        { host, port, servername: host, rejectUnauthorized },
        () => {
          sock.off('error', onError);
          resolve(sock);
        }
      );
      sock.once('error', onError);
    } else {
      const sock = net.connect({ host, port }, () => {
        sock.off('error', onError);
        resolve(sock);
      });
      sock.once('error', onError);
    }
  });
}

/**
 * Sends an email directly over SMTP (supports implicit TLS on 465 and STARTTLS on 587).
 */
export async function sendSmtpMail({
  host,
  port = 587,
  secure = false,
  user,
  pass,
  from,
  to,
  replyTo,
  subject,
  text,
  html,
  ehloDomain = 'localhost',
  rejectUnauthorized = true,
}) {
  const envelopeFrom = extractEmailAddress(from) || extractEmailAddress(user);
  const envelopeTo = extractEmailAddress(to);
  let socket = await connectSocket({ host, port, secure, rejectUnauthorized });

  try {
    await sendCommand(socket, null, [220]);
    const ehlo = await sendCommand(socket, `EHLO ${ehloDomain}`, [250]);

    if (!secure && /STARTTLS/i.test(ehlo.message)) {
      await sendCommand(socket, 'STARTTLS', [220]);
      socket = await upgradeToTls(socket, host, rejectUnauthorized);
      await sendCommand(socket, `EHLO ${ehloDomain}`, [250]);
    }

    if (user && pass) {
      const plainToken = Buffer.from(`\0${user}\0${pass}`, 'utf8').toString('base64');
      try {
        await sendCommand(socket, `AUTH PLAIN ${plainToken}`, [235]);
      } catch {
        // Fallback to AUTH LOGIN for servers that prefer step-by-step login
        await sendCommand(socket, 'AUTH LOGIN', [334]);
        await sendCommand(socket, Buffer.from(user, 'utf8').toString('base64'), [334]);
        await sendCommand(socket, Buffer.from(pass, 'utf8').toString('base64'), [235]);
      }
    }

    await sendCommand(socket, `MAIL FROM:<${envelopeFrom}>`, [250]);
    await sendCommand(socket, `RCPT TO:<${envelopeTo}>`, [250, 251]);
    await sendCommand(socket, 'DATA', [354]);

    const boundary = `----=_Part_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;
    const domain = envelopeFrom.split('@')[1] || 'localhost';
    const messageId = `<${crypto.randomUUID()}@${domain}>`;
    const dateHeader = new Date().toUTCString();

    const headers = [
      `Date: ${dateHeader}`,
      `Message-ID: ${messageId}`,
      `From: ${from}`,
      `To: ${to}`,
      replyTo ? `Reply-To: ${replyTo}` : null,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ]
      .filter(Boolean)
      .join('\r\n');

    const body = [
      `--${boundary}`,
      'Content-Type: text/plain; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      encodeBase64Lines(text),
      `--${boundary}`,
      'Content-Type: text/html; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      encodeBase64Lines(html),
      `--${boundary}--`,
      '',
    ].join('\r\n');

    socket.write(`${dotStuff(`${headers}\r\n\r\n${body}`)}\r\n.\r\n`);
    const dataResp = await sendCommand(socket, null, [250]);
    await sendCommand(socket, 'QUIT', [221]);
    return { messageId, response: dataResp.message };
  } finally {
    socket.end();
  }
}
