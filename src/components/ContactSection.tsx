import React, { useState, useEffect } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { Mail, Github, Linkedin, Copy, Check, Send, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Reveal } from './MotionPrimitives';
import { SignatureMark } from './SignatureMark';

interface ContactSectionProps {
  initialSubject?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialSubject,
}) => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject || '');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialSubject) {
      setSubject(initialSubject);
    }
  }, [initialSubject]);

  const copyEmail = () => {
    navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const mailtoHref = `mailto:${DEVELOPER_PROFILE.email}?subject=${encodeURIComponent(
    subject || 'Freelance Engineering Inquiry'
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    try {
      confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#7D5722', '#F6F1E7', '#D6B37C'],
      });
    } catch {
      // ignore
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28 bg-[#070606] relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
              09. Direct Contact
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F6F1E7] tracking-tight mb-4 [text-wrap:balance]">
              Let&apos;s Build Something{' '}
              <em className="italic font-normal text-[#D6B37C]">
                Enduring
              </em>
            </h2>
            <p className="text-sm sm:text-base text-[#F6F1E7]/70 leading-relaxed mb-8">
              Share your timeline, technical objectives, or open engineering role details. Expect a thoughtful response within 12 hours across IST, EST, and GMT.
            </p>

            <div className="bg-[#100E0C] p-4 rounded-xl border border-[#D6B37C]/20 mb-6 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[#D6B37C]">
                  Direct Email
                </div>
                <div className="text-sm font-semibold text-[#F6F1E7] break-all">
                  {DEVELOPER_PROFILE.email}
                </div>
              </div>

              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="p-2.5 rounded-lg bg-[#1C1814] hover:bg-[#7D5722] text-[#F6F1E7] border border-[#D6B37C]/20 transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[#D6B37C]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono text-[#F6F1E7]/65">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#D6B37C]" />
                <span>{DEVELOPER_PROFILE.location}</span>
              </div>
              <div>Typical reply window: under 12 hours</div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-8">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#100E0C] hover:border-[#D6B37C] border border-[#D6B37C]/20 text-xs font-medium text-[#F6F1E7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Github className="w-4 h-4" />
                <span>GitHub @{DEVELOPER_PROFILE.githubUser}</span>
              </a>

              <a
                href={DEVELOPER_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#100E0C] hover:border-[#D6B37C] border border-[#D6B37C]/20 text-xs font-medium text-[#F6F1E7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Linkedin className="w-4 h-4 text-[#D6B37C]" />
                <span>LinkedIn</span>
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-[#D6B37C]/15">
              <SignatureMark className="w-32 h-auto text-[#F6F1E7]/85" accentColor="#D6B37C" delay={0.2} />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="bg-[#100E0C] rounded-2xl p-6 sm:p-8 border border-[#D6B37C]/25 shadow-xl">
              <h3 className="font-editorial text-2xl font-semibold text-[#F6F1E7] mb-5">
                Send a Project Note
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                  >
                    Subject / Commission Type
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Agentic AI Pipeline / Interactive WebGL Site"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                  >
                    Project Goals & Timeline
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me what you are building, desired launch window, and any links to review..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#7D5722] hover:bg-[#D6B37C] hover:text-[#070606] text-xs font-semibold text-[#F6F1E7] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>Prepare Direct Message</span>
                </button>
              </form>

              {submitted && (
                <div className="mt-5 p-4 rounded-xl bg-[#070606] border border-[#D6B37C]/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#F6F1E7] flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#D6B37C] shrink-0" />
                    <span>Message drafted — launch your email client to send.</span>
                  </div>
                  <a
                    href={mailtoHref}
                    className="px-3.5 py-2 rounded-lg bg-[#7D5722] hover:bg-[#D6B37C] hover:text-[#070606] text-[#F6F1E7] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send via Email</span>
                  </a>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
