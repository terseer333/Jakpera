import { Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { apiFetch, hasConfiguredApi } from '../../lib/api';
import { isTodoValue, site } from '../../lib/content';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WAKING_MESSAGE = 'Waking up the server — this can take up to a minute on first use…';

function validateForm({ name, email, message }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.name = 'Name must be between 2 and 80 characters.';
  }
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
    errors.message = 'Message must be between 10 and 2000 characters.';
  }

  return errors;
}

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [waking, setWaking] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const wakingTimerRef = useRef(null);

  const hasRealEmail = !isTodoValue(site.email) && site.email.includes('@');
  const mailtoHref = hasRealEmail ? `mailto:${site.email}` : 'mailto:?subject=Portfolio%20Inquiry';

  useEffect(() => {
    return () => {
      if (wakingTimerRef.current) clearTimeout(wakingTimerRef.current);
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'idle', text: '' });
    setWaking(false);

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({ type: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }

    setSubmitting(true);
    wakingTimerRef.current = setTimeout(() => {
      setWaking(true);
      setStatus({ type: 'waking', text: WAKING_MESSAGE });
    }, 5000);

    try {
      const response = await apiFetch('/api/contact', {
        method: 'POST',
        timeoutMs: 60000,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });

      if (response?.ok !== true) {
        throw new Error(
          'Could not send your message right now. Please try again or email directly below.'
        );
      }

      setForm({ name: '', email: '', message: '', website: '' });
      setErrors({});
      setStatus({
        type: 'success',
        text: 'Message sent! Thanks for reaching out — I will get back to you soon.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err?.detail ||
          err?.message ||
          'Could not send your message right now. Please try again or email directly below.',
      });
    } finally {
      if (wakingTimerRef.current) {
        clearTimeout(wakingTimerRef.current);
        wakingTimerRef.current = null;
      }
      setWaking(false);
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-[80px] md:py-[100px]">
      <Reveal>
        <SectionHeading number="04" title="Get In Touch" id="contact-heading" />

        <div className="mx-auto max-w-2xl">
          <p className="mb-8 text-base leading-relaxed text-text sm:text-lg">{site.contactBlurb}</p>

          {!hasConfiguredApi ? (
            <div className="space-y-4 rounded border border-border bg-surface p-6 sm:p-8">
              <p className="text-sm leading-relaxed text-text sm:text-base">
                The contact form is unavailable in this preview because no API endpoint is
                configured.
              </p>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 font-mono text-sm text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email me directly</span>
              </a>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-5 rounded border border-border bg-surface p-6 sm:p-8"
            >
              {/* Hidden honeypot field to trap automated submissions */}
              <div aria-hidden="true" className="hidden">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-xs text-heading"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    placeholder="Your name"
                    className="w-full rounded border border-border bg-bg px-3.5 py-2.5 text-sm text-heading placeholder:text-text/50 focus:border-accent"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 font-mono text-xs text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-xs text-heading"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    placeholder="you@example.com"
                    className="w-full rounded border border-border bg-bg px-3.5 py-2.5 text-sm text-heading placeholder:text-text/50 focus:border-accent"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 font-mono text-xs text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-xs text-heading"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  placeholder="Tell me about what you're building or hiring for..."
                  className="w-full rounded border border-border bg-bg px-3.5 py-2.5 text-sm text-heading placeholder:text-text/50 focus:border-accent"
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1.5 font-mono text-xs text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <Button type="submit" variant="solid" disabled={submitting}>
                  {submitting ? (waking ? 'Waking up server...' : 'Sending...') : 'Send message'}
                </Button>

                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 font-mono text-xs text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Or email me directly</span>
                </a>
              </div>

              <div aria-live="polite" className="min-h-5">
                {status.type === 'waking' && (
                  <p role="status" className="font-mono text-xs text-accent">
                    {status.text}
                  </p>
                )}
                {status.type === 'success' && (
                  <p role="status" className="font-mono text-xs text-emerald-400">
                    {status.text}
                  </p>
                )}
                {status.type === 'error' && (
                  <p role="alert" className="font-mono text-xs text-red-400">
                    {status.text}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}
