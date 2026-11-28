import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Mail, Send, AlertCircle } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/projects';
import { spaceAudio } from '../utils/audioEngine';

interface ContactSectionProps {
  onNotify: (title: string, detail?: string, tone?: 'cyan' | 'emerald' | 'amber') => void;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

// Future backend endpoint configuration hook (leave null until server API is connected)
const CONTACT_API_ENDPOINT: string | null = null;

export function ContactSection({ onNotify }: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [transportNotice, setTransportNotice] = useState<string | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    spaceAudio.playClick();
    setTransportNotice(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (CONTACT_API_ENDPOINT) {
      setSubmitting(true);
      try {
        const res = await fetch(CONTACT_API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName, email, message }),
        });
        if (!res.ok) throw new Error('Failed to send message');
        onNotify('Message Sent', 'Your message was delivered successfully.', 'emerald');
        setFullName('');
        setEmail('');
        setMessage('');
      } catch {
        onNotify('Delivery Error', 'Unable to reach the mail server right now.', 'amber');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Honest client-side behavior: do not pretend a message was delivered when no backend exists.
    setTransportNotice(
      'Direct web-form delivery requires a backend mail service. Use the direct email link below to send your validated message in your mail client.',
    );
    onNotify(
      'Form Validated',
      'No backend mail relay is configured yet. Use "Send via Email Client" below.',
      'amber',
    );
  };

  const mailtoHref = `mailto:${DEVELOPER_PROFILE.contactEmail}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${fullName.trim() || 'Visitor'}`,
  )}&body=${encodeURIComponent(
    `Name: ${fullName.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
  )}`;

  const handleCopyEmail = async () => {
    spaceAudio.playClick();
    try {
      await navigator.clipboard.writeText(DEVELOPER_PROFILE.contactEmail);
      onNotify('Email Copied', DEVELOPER_PROFILE.contactEmail, 'emerald');
    } catch {
      onNotify('Copy Unavailable', DEVELOPER_PROFILE.contactEmail, 'cyan');
    }
  };

  return (
    <section id="contact" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="space-panel-elevated grid grid-cols-1 gap-10 rounded-3xl p-6 sm:p-10 lg:grid-cols-12 lg:p-12"
        >
          {/* Left Station Briefing */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
                05. Communication Station
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
                {DEVELOPER_PROFILE.contactTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                {DEVELOPER_PROFILE.contactSubtitle}
              </p>
            </div>

            <div className="mt-8 space-y-4 border-t border-slate-800/90 pt-6">
              <div>
                <p className="font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                  Direct Frequency
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${DEVELOPER_PROFILE.contactEmail}`}
                    className="font-mono text-sm text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline"
                  >
                    {DEVELOPER_PROFILE.contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-white"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                {DEVELOPER_PROFILE.upperName} · {DEVELOPER_PROFILE.title}
              </p>
            </div>
          </div>

          {/* Right Communication Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 lg:col-span-7"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-full-name"
                  className="block font-mono text-xs tracking-[0.12em] text-slate-300 uppercase"
                >
                  Full Name
                </label>
                <input
                  id="contact-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ismingiz va familiyangiz"
                  aria-invalid={Boolean(errors.fullName)}
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-700/90 bg-[#050a18] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-amber-300">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-xs tracking-[0.12em] text-slate-300 uppercase"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-700/90 bg-[#050a18] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-amber-300">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs tracking-[0.12em] text-slate-300 uppercase"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Loyiha g'oyangiz yoki taklifingiz haqida yozing..."
                aria-invalid={Boolean(errors.message)}
                className="mt-2 w-full rounded-xl border border-slate-700/90 bg-[#050a18] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
              {errors.message && (
                <p className="mt-1.5 text-xs text-amber-300">{errors.message}</p>
              )}
            </div>

            {transportNotice && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div className="space-y-2">
                  <p>{transportNotice}</p>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send via Email Client ({DEVELOPER_PROFILE.contactEmail})
                  </a>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-400/20 px-6 py-3 font-display text-xs font-semibold tracking-[0.12em] text-cyan-50 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-400/30 hover:text-white disabled:opacity-50"
              >
                <Send className="h-4 w-4 text-cyan-300" />
                {submitting ? 'SENDING...' : 'SEND MESSAGE'}
              </button>

              <a
                href={mailtoHref}
                onClick={() => spaceAudio.playClick()}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 font-display text-xs font-semibold tracking-[0.1em] text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white"
              >
                <Mail className="h-4 w-4 text-sky-400" />
                DIRECT EMAIL
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
