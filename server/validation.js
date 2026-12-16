const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function hasHeaderInjection(value) {
  return /[\r\n]/.test(value);
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateContactPayload(payload) {
  const errors = {};
  const data = payload && typeof payload === 'object' ? payload : {};

  const fullName = typeof data.fullName === 'string' ? data.fullName.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const subject = typeof data.subject === 'string' ? data.subject.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length > 120 || hasHeaderInjection(fullName)) {
    errors.fullName = 'Please enter a valid full name (max 120 characters).';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 254 || hasHeaderInjection(email) || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length > 200 || hasHeaderInjection(subject)) {
    errors.subject = 'Please enter a valid subject (max 200 characters).';
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length > 5000) {
    errors.message = 'Message must be 5000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { fullName, email, subject, message },
  };
}
