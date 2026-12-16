export const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const INITIAL_CONTACT_FORM = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
};

export const CONTACT_SUCCESS_MESSAGE =
  "Your message has been sent successfully. I'll get back to you soon!";

export function validateContactForm(values) {
  const errors = {};
  const fullName = (values.fullName || '').trim();
  const email = (values.email || '').trim();
  const subject = (values.subject || '').trim();
  const message = (values.message || '').trim();

  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length > 120) {
    errors.fullName = 'Full name must be 120 characters or fewer.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > 254 || !EMAIL_FORMAT_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Please enter a subject.';
  } else if (subject.length > 200) {
    errors.subject = 'Subject must be 200 characters or fewer.';
  }

  if (!message) {
    errors.message = 'Please enter your message.';
  } else if (message.length > 5000) {
    errors.message = 'Message must be 5000 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    payload: { fullName, email, subject, message },
  };
}

export async function submitContactForm(
  payload,
  {
    endpoint = '/api/contact',
    fetchImpl = fetch,
  } = {}
) {
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.ok) {
    const error = new Error(
      data?.error || 'Unable to send your message right now. Please try again later.'
    );
    error.fieldErrors = data?.errors || {};
    error.status = response.status;
    throw error;
  }

  return {
    message: data.message || CONTACT_SUCCESS_MESSAGE,
  };
}
