import { useState, useRef } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import Section from '../components/Section';
import { motion as Motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';
import {
  INITIAL_CONTACT_FORM,
  CONTACT_SUCCESS_MESSAGE,
  validateContactForm,
  submitContactForm,
} from '../utils/contactForm';

const CONTACT_API_ENDPOINT = import.meta.env.VITE_CONTACT_API_URL || '/api/contact';

export default function Contact() {
  const { socials } = PORTFOLIO_DATA;

  const filteredSocials = socials.filter((s) =>
    ['instagram', 'LINKEDIN', 'Facebook'].includes(s.name)
  );

  const [formData, setFormData] = useState(INITIAL_CONTACT_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: string }

  const submittingRef = useRef(false);
  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);

  const focusFirstInvalid = (errors) => {
    const order = [
      ['fullName', fullNameRef],
      ['email', emailRef],
      ['subject', subjectRef],
      ['message', messageRef],
    ];
    for (const [key, ref] of order) {
      if (errors[key] && ref.current) {
        ref.current.focus();
        break;
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status) {
      setStatus(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const { isValid, errors, payload } = validateContactForm(formData);
    if (!isValid) {
      setFieldErrors(errors);
      setStatus({
        type: 'error',
        text: 'Please correct the highlighted fields before sending.',
      });
      focusFirstInvalid(errors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setStatus(null);

    try {
      const result = await submitContactForm(payload, { endpoint: CONTACT_API_ENDPOINT });
      setFormData(INITIAL_CONTACT_FORM);
      setStatus({
        type: 'success',
        text: result.message || CONTACT_SUCCESS_MESSAGE,
      });
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
        focusFirstInvalid(err.fieldErrors);
      }
      setStatus({
        type: 'error',
        text: err.message || 'Unable to send your message right now. Please try again later.',
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-[12px] bg-[#0A0A0A] border px-4 py-3 text-[15px] text-white placeholder:text-white/35 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D3BFF]/40 disabled:opacity-60';

  return (
    <Section id="contact" className="bg-black text-white px-[24px] md:px-[40px] py-20 md:py-32 border-t border-white/5">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-16">
        {/* Left Side: Typography, Socials & Compact Avatar */}
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">
          <Motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="text-[clamp(44px,11vw,60px)] md:text-[7vw] lg:text-[92px] font-black uppercase leading-[0.9] tracking-[-0.05em] mb-8"
          >
            LET&apos;S MAKE YOUR <br /> <span className="text-[#6D3BFF]">DESIGN SHINE</span>
          </Motion.h2>

          <Motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-[14px] md:text-[18px] lg:text-[20px] font-bold uppercase tracking-[0.05em] leading-[1.6] text-white/70 max-w-[600px] mb-10 md:mb-12"
          >
            “PASSIONATE ABOUT CREATING CLEAN, FUNCTIONAL, AND VISUALLY ENGAGING APPLICATIONS THAT MAKE A DIFFERENCE.”
          </Motion.p>

          {/* Compact Profile Badge */}
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex items-center gap-4 mb-10 md:mb-12"
          >
            <div className="w-14 h-14 rounded-full overflow-hidden border border-white/15 bg-[#111111] shrink-0">
              <img
                src="/assets/anglakpa.png"
                alt="Ang Lakpa Sherpa"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="text-left">
              <p className="text-[15px] font-bold tracking-tight text-white">Ang Lakpa Sherpa</p>
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/55">
                Product Designer · Kathmandu, Nepal
              </p>
            </div>
          </Motion.div>

          {/* Social Links */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 md:gap-12">
            {filteredSocials.map((social, idx) => (
              <Motion.a
                key={idx}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.6 + idx * 0.1 }}
                className="group relative flex items-center gap-2 text-[12px] md:text-[18px] font-bold uppercase tracking-widest text-white/90 hover:text-[#6D3BFF] transition-colors duration-300"
              >
                <span className="relative">
                  {social.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#6D3BFF] group-hover:w-full transition-all duration-300" />
                </span>
                <span className="text-[10px] md:text-[12px] transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300">
                  ↗
                </span>
              </Motion.a>
            ))}
          </div>
        </div>

        {/* Right Side: Contact Me Form */}
        <Motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full lg:w-[48%] lg:max-w-[580px] shrink-0 rounded-[20px] md:rounded-[28px] bg-[#111111] border border-white/10 p-6 sm:p-8 md:p-10"
        >
          <div className="mb-6">
            <h3 className="text-[22px] md:text-[26px] font-bold tracking-[-0.02em] text-white">
              Send a Message
            </h3>
            <p className="mt-1.5 text-[14px] text-white/60 leading-relaxed">
              Have a project, role, or collaboration in mind? Drop me a note below.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="contact-full-name"
                  className="block text-[11px] font-bold uppercase tracking-[0.15em] text-white/75 mb-2"
                >
                  Full Name <span className="text-[#6D3BFF]" aria-hidden="true">*</span>
                </label>
                <input
                  ref={fullNameRef}
                  id="contact-full-name"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  disabled={isSubmitting}
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? 'contact-full-name-error' : undefined}
                  className={`${inputBaseClass} ${
                    fieldErrors.fullName
                      ? 'border-red-500/80 focus:border-red-400'
                      : 'border-white/15 focus:border-[#6D3BFF]'
                  }`}
                />
                {fieldErrors.fullName && (
                  <p id="contact-full-name-error" role="alert" className="mt-1.5 text-[12px] font-medium text-red-400">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.15em] text-white/75 mb-2"
                >
                  Email Address <span className="text-[#6D3BFF]" aria-hidden="true">*</span>
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  disabled={isSubmitting}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  className={`${inputBaseClass} ${
                    fieldErrors.email
                      ? 'border-red-500/80 focus:border-red-400'
                      : 'border-white/15 focus:border-[#6D3BFF]'
                  }`}
                />
                {fieldErrors.email && (
                  <p id="contact-email-error" role="alert" className="mt-1.5 text-[12px] font-medium text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="contact-subject"
                className="block text-[11px] font-bold uppercase tracking-[0.15em] text-white/75 mb-2"
              >
                Subject <span className="text-[#6D3BFF]" aria-hidden="true">*</span>
              </label>
              <input
                ref={subjectRef}
                id="contact-subject"
                name="subject"
                type="text"
                required
                disabled={isSubmitting}
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project inquiry or collaboration"
                aria-invalid={Boolean(fieldErrors.subject)}
                aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                className={`${inputBaseClass} ${
                  fieldErrors.subject
                    ? 'border-red-500/80 focus:border-red-400'
                    : 'border-white/15 focus:border-[#6D3BFF]'
                }`}
              />
              {fieldErrors.subject && (
                <p id="contact-subject-error" role="alert" className="mt-1.5 text-[12px] font-medium text-red-400">
                  {fieldErrors.subject}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] font-bold uppercase tracking-[0.15em] text-white/75 mb-2"
              >
                Message <span className="text-[#6D3BFF]" aria-hidden="true">*</span>
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={5}
                required
                disabled={isSubmitting}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project, timeline, and goals..."
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                className={`${inputBaseClass} resize-y min-h-[132px] ${
                  fieldErrors.message
                    ? 'border-red-500/80 focus:border-red-400'
                    : 'border-white/15 focus:border-[#6D3BFF]'
                }`}
              />
              {fieldErrors.message && (
                <p id="contact-message-error" role="alert" className="mt-1.5 text-[12px] font-medium text-red-400">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {/* Submission Feedback */}
            {status?.type === 'success' && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-[12px] border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-[14px] text-emerald-200 flex items-start gap-2.5"
              >
                <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-400" />
                <span>{status.text}</span>
              </div>
            )}

            {status?.type === 'error' && (
              <div
                role="alert"
                aria-live="assertive"
                className="rounded-[12px] border border-red-500/30 bg-red-500/10 px-4 py-3 text-[14px] text-red-200 flex items-start gap-2.5"
              >
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
                <span>{status.text}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[48px] px-7 rounded-full bg-[#6D3BFF] hover:bg-[#5b2ee6] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-[15px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D3BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Motion.div>
      </div>
    </Section>
  );
}
