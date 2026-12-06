import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CONTACT_EMAIL, INSTAGRAM_URL } from '../types/project';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const handleComposeSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSentNotice(false);

    const cleanName = name.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMsg = message.trim();

    if (!cleanName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanMsg.length < 5) {
      setFormError('Please include a brief message (at least 5 characters).');
      return;
    }

    const subject = encodeURIComponent(`Project Inquiry from ${cleanName}`);
    const body = encodeURIComponent(`From: ${cleanName} (${cleanEmail})\n\n${cleanMsg}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSentNotice(true);
  };

  return (
    <section id="contact" className="py-16 border-t border-[#07506A]/60 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Direct Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#00D9F5]">Contact</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0F8FF] text-balance">
                Let&apos;s build something{' '}
                <span className="text-[#00D9F5]">remarkable</span>
              </h2>
              <p className="text-sm sm:text-base text-[#A8BAC8] leading-relaxed">
                Have a website, web application, or digital product in mind? Reach out directly by
                email or connect on Instagram.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="rounded-xl bg-[#002033] border border-[#07506A] p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs text-[#A8BAC8]">Email</div>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="mt-1 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#F0F8FF] hover:text-[#00D9F5] transition-colors truncate"
                  >
                    <Mail className="w-4 h-4 text-[#00D9F5] shrink-0" />
                    <span className="truncate">{CONTACT_EMAIL}</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-3 py-1.5 rounded-lg border border-[#07506A] hover:border-[#00D9F5] bg-[#002638] text-xs font-medium text-[#F0F8FF] hover:text-[#00D9F5] transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00D9F5]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#002033] border border-[#07506A] hover:border-[#00D9F5] p-5 flex items-center justify-between gap-4 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#A8BAC8]">Instagram</div>
                  <div className="mt-1 text-sm sm:text-base font-medium text-[#F0F8FF] group-hover:text-[#00D9F5] transition-colors truncate">
                    @techwithgroovy
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9F5] shrink-0">
                  <span>Open Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleComposeSubmit}
              noValidate
              className="rounded-xl bg-[#002033] border border-[#07506A] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#A8BAC8]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/60"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#A8BAC8]">
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/60"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#A8BAC8]">
                  Project Details
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the website or application you want to build..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/60 resize-y"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs text-rose-300">
                  {formError}
                </p>
              )}

              {sentNotice && (
                <p role="status" className="text-xs text-[#00D9F5]">
                  Your mail client has been opened with your inquiry addressed to {CONTACT_EMAIL}.
                </p>
              )}

              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-xs text-[#A8BAC8]">
                  Direct reply from {CONTACT_EMAIL}
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] text-sm font-semibold text-[#001B2B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
