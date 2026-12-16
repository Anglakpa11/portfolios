import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';

import {
  validateContactForm,
  submitContactForm,
  CONTACT_SUCCESS_MESSAGE,
} from '../src/utils/contactForm.js';
import { validateContactPayload } from '../server/validation.js';
import { extractEmailAddress } from '../server/smtpClient.js';
import { buildContactEmail, sendContactEmail } from '../server/emailService.js';
import { createContactHandler } from '../server/contactHandler.js';

function createMockSmtpServer() {
  const received = [];

  const server = net.createServer((socket) => {
    let buffer = '';
    let inData = false;
    let dataBuffer = '';
    const session = { commands: [], mailFrom: null, rcptTo: null, rawMessage: '' };

    socket.write('220 mock-smtp.local ESMTP\r\n');

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      while (buffer.length > 0) {
        if (inData) {
          const endIdx = buffer.indexOf('\r\n.\r\n');
          if (endIdx === -1) {
            break;
          }
          dataBuffer += buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inData = false;
          session.rawMessage = dataBuffer;
          received.push(session);
          socket.write('250 2.0.0 OK queued\r\n');
          continue;
        }

        const lineEnd = buffer.indexOf('\r\n');
        if (lineEnd === -1) break;
        const line = buffer.slice(0, lineEnd);
        buffer = buffer.slice(lineEnd + 2);
        session.commands.push(line);

        if (/^EHLO /i.test(line)) {
          socket.write('250-mock-smtp.local\r\n250 AUTH PLAIN LOGIN\r\n');
        } else if (/^AUTH PLAIN /i.test(line)) {
          socket.write('235 2.7.0 Authentication successful\r\n');
        } else if (/^MAIL FROM:/i.test(line)) {
          session.mailFrom = line;
          socket.write('250 2.1.0 Ok\r\n');
        } else if (/^RCPT TO:/i.test(line)) {
          session.rcptTo = line;
          socket.write('250 2.1.5 Ok\r\n');
        } else if (/^DATA$/i.test(line)) {
          inData = true;
          dataBuffer = '';
          socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (/^QUIT$/i.test(line)) {
          socket.write('221 2.0.0 Bye\r\n');
          socket.end();
        } else {
          socket.write('500 Unrecognized command\r\n');
        }
      }
    });
  });

  return { server, received };
}

test('client validation requires all fields and valid email format', () => {
  const emptyResult = validateContactForm({
    fullName: '   ',
    email: '',
    subject: '',
    message: ' ',
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.subject);
  assert.ok(emptyResult.errors.message);

  const badEmailResult = validateContactForm({
    fullName: 'Jane Doe',
    email: 'invalid-email',
    subject: 'Project Inquiry',
    message: 'Hello there!',
  });
  assert.equal(badEmailResult.isValid, false);
  assert.ok(badEmailResult.errors.email);
  assert.equal(badEmailResult.errors.fullName, undefined);

  const validResult = validateContactForm({
    fullName: ' Jane Doe ',
    email: ' jane@example.com ',
    subject: ' Design Collaboration ',
    message: ' Let us work together! ',
  });
  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.payload, {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    subject: 'Design Collaboration',
    message: 'Let us work together!',
  });
});

test('server validation blocks header injection and enforces length limits', () => {
  const injected = validateContactPayload({
    fullName: 'Jane\r\nBcc: attacker@evil.com',
    email: 'jane@example.com',
    subject: 'Hello',
    message: 'Valid body',
  });
  assert.equal(injected.valid, false);
  assert.ok(injected.errors.fullName);

  const subjectInjected = validateContactPayload({
    fullName: 'Jane',
    email: 'jane@example.com',
    subject: 'Hello\nBcc: attacker@evil.com',
    message: 'Valid body',
  });
  assert.equal(subjectInjected.valid, false);
  assert.ok(subjectInjected.errors.subject);
});

test('extractEmailAddress extracts bare email from display-name format', () => {
  assert.equal(
    extractEmailAddress('Portfolio Contact <owner@gmail.com>'),
    'owner@gmail.com'
  );
  assert.equal(extractEmailAddress('owner@gmail.com'), 'owner@gmail.com');
});

test('buildContactEmail escapes HTML and includes all sender fields', () => {
  const built = buildContactEmail({
    fullName: 'Alice <script>alert(1)</script>',
    email: 'alice@example.com',
    subject: 'Website Redesign',
    message: 'Line 1\nLine 2 & <tag>',
  });

  assert.equal(built.subject, '[Portfolio Contact] Website Redesign');
  assert.match(built.text, /Name: Alice <script>alert\(1\)<\/script>/);
  assert.match(built.text, /Email: alice@example\.com/);
  assert.match(built.text, /Line 1\nLine 2 & <tag>/);
  assert.match(built.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(built.html, /Line 1<br \/>Line 2 &amp; &lt;tag&gt;/);
});

test('sendContactEmail supports GMAIL_USER and strips App Password spaces', async () => {
  let capturedSmtp = null;
  const mockSmtp = async (options) => {
    capturedSmtp = options;
  };

  const result = await sendContactEmail(
    {
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      subject: 'Gmail Test',
      message: 'Hello via Gmail',
    },
    {
      env: {
        GMAIL_USER: 'designer@gmail.com',
        GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
      },
      smtpSendImpl: mockSmtp,
    }
  );

  assert.equal(result.provider, 'gmail');
  assert.equal(capturedSmtp.host, 'smtp.gmail.com');
  assert.equal(capturedSmtp.port, 465);
  assert.equal(capturedSmtp.secure, true);
  assert.equal(capturedSmtp.user, 'designer@gmail.com');
  assert.equal(capturedSmtp.pass, 'abcdefghijklmnop');
  assert.equal(capturedSmtp.to, 'designer@gmail.com');
  assert.equal(capturedSmtp.from, 'Portfolio Contact <designer@gmail.com>');
  assert.equal(capturedSmtp.replyTo, 'jane@example.com');
});

test('sendContactEmail dispatches via Resend API when RESEND_API_KEY is set', async () => {
  let capturedRequest = null;
  const mockFetch = async (url, options) => {
    capturedRequest = { url, options };
    return {
      ok: true,
      status: 200,
      text: async () => '{"id":"msg_123"}',
    };
  };

  const result = await sendContactEmail(
    {
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      subject: 'Hello',
      message: 'Testing Resend',
    },
    {
      env: {
        CONTACT_TO_EMAIL: 'owner@example.com',
        RESEND_API_KEY: 're_test_key',
      },
      fetchImpl: mockFetch,
    }
  );

  assert.equal(result.provider, 'resend');
  assert.equal(capturedRequest.url, 'https://api.resend.com/emails');
  const sentBody = JSON.parse(capturedRequest.options.body);
  assert.deepEqual(sentBody.to, ['owner@example.com']);
  assert.equal(sentBody.reply_to, 'jane@example.com');
  assert.match(sentBody.text, /Testing Resend/);
});

test('sendContactEmail throws 503 when server email recipient is not configured', async () => {
  await assert.rejects(
    () =>
      sendContactEmail(
        {
          fullName: 'Jane',
          email: 'jane@example.com',
          subject: 'Hi',
          message: 'Test',
        },
        { env: {} }
      ),
    (err) => err.statusCode === 503
  );
});

test('end-to-end contact form submission through HTTP API and SMTP delivery', async () => {
  const { server: smtpServer, received } = createMockSmtpServer();
  await new Promise((resolve) => smtpServer.listen(0, '127.0.0.1', resolve));
  const smtpPort = smtpServer.address().port;

  const rateBuckets = new Map();
  const handler = createContactHandler({
    env: {
      CONTACT_TO_EMAIL: 'owner@example.com',
      CONTACT_FROM_EMAIL: 'Portfolio Contact <noreply@example.com>',
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: String(smtpPort),
      SMTP_SECURE: 'false',
      SMTP_USER: 'smtp-user',
      SMTP_PASS: 'smtp-pass',
    },
    rateBuckets,
  });

  const apiServer = http.createServer((req, res) => {
    if (req.url === '/api/contact') {
      handler(req, res);
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
  const apiPort = apiServer.address().port;
  const endpoint = `http://127.0.0.1:${apiPort}/api/contact`;

  try {
    // 1. Validation error preserves client ability to retry
    await assert.rejects(
      () =>
        submitContactForm(
          { fullName: '', email: 'bad', subject: '', message: '' },
          { endpoint }
        ),
      (err) =>
        err.status === 400 &&
        Boolean(err.fieldErrors.fullName) &&
        Boolean(err.fieldErrors.email)
    );

    // 2. Valid submission sends email over SMTP and returns exact success message
    const res = await submitContactForm(
      {
        fullName: 'Alex Rivera',
        email: 'alex@example.com',
        subject: 'UI/UX Project',
        message: 'Would love to collaborate on our web app.',
      },
      { endpoint }
    );

    assert.equal(res.message, CONTACT_SUCCESS_MESSAGE);
    assert.equal(received.length, 1);
    assert.equal(received[0].mailFrom, 'MAIL FROM:<noreply@example.com>');
    assert.equal(received[0].rcptTo, 'RCPT TO:<owner@example.com>');
    assert.match(received[0].rawMessage, /^Date: /m);
    assert.match(received[0].rawMessage, /^Message-ID: <[^@]+@example\.com>/m);
    assert.match(received[0].rawMessage, /From: Portfolio Contact <noreply@example\.com>/);
    assert.match(received[0].rawMessage, /Reply-To: alex@example\.com/);
    const decodedText = Buffer.from(
      received[0].rawMessage
        .split('Content-Transfer-Encoding: base64\r\n\r\n')[1]
        .split('\r\n--')[0]
        .replace(/\r?\n/g, ''),
      'base64'
    ).toString('utf8');
    assert.match(decodedText, /Alex Rivera/);
    assert.match(decodedText, /Would love to collaborate on our web app\./);
  } finally {
    await new Promise((resolve) => apiServer.close(resolve));
    await new Promise((resolve) => smtpServer.close(resolve));
  }
});
