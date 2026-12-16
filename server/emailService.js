import { escapeHtml } from './validation.js';
import { sendSmtpMail, extractEmailAddress } from './smtpClient.js';

export function buildContactEmail({ fullName, email, subject, message }) {
  const emailSubject = `[Portfolio Contact] ${subject}`;

  const text = [
    'New contact form submission from your portfolio:',
    '',
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0a0a0a; color: #f5f5f5; border-radius: 12px; border: 1px solid #262626;">
      <p style="margin: 0 0 16px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #6D3BFF; font-weight: 700;">
        New Portfolio Message
      </p>
      <h2 style="margin: 0 0 20px; font-size: 22px; color: #ffffff;">${safeSubject}</h2>
      <div style="padding: 16px; background: #141414; border-radius: 8px; border: 1px solid #262626; margin-bottom: 20px;">
        <p style="margin: 0 0 8px; font-size: 14px; color: #d4d4d4;"><strong style="color: #ffffff;">From:</strong> ${safeName}</p>
        <p style="margin: 0; font-size: 14px; color: #d4d4d4;"><strong style="color: #ffffff;">Email:</strong> <a href="mailto:${safeEmail}" style="color: #6D3BFF;">${safeEmail}</a></p>
      </div>
      <div style="font-size: 15px; line-height: 1.65; color: #e5e5e5;">
        ${safeMessage}
      </div>
    </div>
  `.trim();

  return { subject: emailSubject, text, html };
}

function normalizeSmtpPassword(host, rawPass) {
  const trimmed = String(rawPass || '').trim();
  // Google App Passwords are displayed as four 4-letter groups separated by spaces
  if (/gmail\.com$/i.test(host) && /^[a-z0-9]{4}(\s+[a-z0-9]{4}){3}$/i.test(trimmed)) {
    return trimmed.replace(/\s+/g, '');
  }
  return trimmed;
}

/**
 * Dispatches a contact submission using server-side env config (Gmail SMTP, Resend, Brevo, or custom SMTP).
 */
export async function sendContactEmail(
  payload,
  { env = process.env, fetchImpl = fetch, smtpSendImpl = sendSmtpMail } = {}
) {
  const gmailUser = (env.GMAIL_USER || '').trim();
  const gmailPass = env.GMAIL_APP_PASSWORD || '';
  const hasGmailShortcut = Boolean(gmailUser && gmailPass);

  const toEmail = (env.CONTACT_TO_EMAIL || gmailUser).trim();
  if (!toEmail) {
    const err = new Error('Email recipient is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const { subject, text, html } = buildContactEmail(payload);

  if (env.RESEND_API_KEY) {
    const fromEmail = (env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>').trim();
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject,
        text,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      const err = new Error(`Email provider rejected request (${res.status}). ${detail}`.trim());
      err.statusCode = 502;
      throw err;
    }
    return { provider: 'resend' };
  }

  if (env.BREVO_API_KEY) {
    const senderEmail = extractEmailAddress(env.CONTACT_FROM_EMAIL) || toEmail;
    const res = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: 'Portfolio Contact' },
        to: [{ email: toEmail }],
        replyTo: { email: payload.email, name: payload.fullName },
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      const err = new Error(`Email provider rejected request (${res.status}). ${detail}`.trim());
      err.statusCode = 502;
      throw err;
    }
    return { provider: 'brevo' };
  }

  const smtpHost = (env.SMTP_HOST || (hasGmailShortcut ? 'smtp.gmail.com' : '')).trim();
  const smtpUser = (env.SMTP_USER || gmailUser).trim();
  const rawSmtpPass = env.SMTP_PASS || gmailPass;

  if (smtpHost && smtpUser && rawSmtpPass) {
    const defaultPort = /gmail\.com$/i.test(smtpHost) && !env.SMTP_PORT ? 465 : 587;
    const port = Number(env.SMTP_PORT || defaultPort);
    const secure =
      env.SMTP_SECURE !== undefined
        ? env.SMTP_SECURE === 'true'
        : port === 465;
    const pass = normalizeSmtpPassword(smtpHost, rawSmtpPass);
    const fromAddress = (
      env.CONTACT_FROM_EMAIL || `Portfolio Contact <${smtpUser}>`
    ).trim();

    const info = await smtpSendImpl({
      host: smtpHost,
      port,
      secure,
      user: smtpUser,
      pass,
      from: fromAddress,
      to: toEmail,
      replyTo: payload.email,
      subject,
      text,
      html,
    });
    return {
      provider: /gmail\.com$/i.test(smtpHost) ? 'gmail' : 'smtp',
      messageId: info?.messageId,
      response: info?.response,
    };
  }

  const err = new Error('Email service is not configured on the server.');
  err.statusCode = 503;
  throw err;
}
