import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { useInquiry } from '../lib/inquiry';
import { gsap, useReveals, useScene } from '../lib/motion';
import { world } from '../three/World';

export const Contact: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const inquiry = useInquiry();
  const [copied, setCopied] = useState<'email' | 'message' | null>(null);
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const field = (k: keyof typeof f) => ({
    id: `contact-${k}`, value: f[k], required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value }),
  });
  useEffect(() => {
    if (inquiry) setF((x) => ({ ...x, subject: inquiry }));
  }, [inquiry]);
  useReveals(ref);
  useScene(ref, () => {
    gsap.fromTo('.contact-title', { '--w': 75 }, { '--w': 118, ease: 'none', scrollTrigger: { trigger: '.contact-title', start: 'top bottom', end: 'top 20%', scrub: true } });
  });

  const subject = f.subject || 'Project inquiry';
  const text = `Name: ${f.name}\nEmail: ${f.email}\n\n${f.message}`;
  const mail = `mailto:${DEVELOPER_PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(DEVELOPER_PROFILE.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  const copy = (what: 'email' | 'message') => void navigator.clipboard.writeText(what === 'email' ? DEVELOPER_PROFILE.email : `${subject}\n\n${text}`).then(() => { setCopied(what); setTimeout(() => setCopied(null), 2000); }, () => {});

  return (
    <section ref={ref} id="contact" className="contact" data-tone="light">
      <div className="wrap">
        <h2 className="contact-title">Let's build something enduring</h2>
        <div className="contact-grid">
          <div data-lift>
            <p>Share your timeline, technical goals, or the role you're hiring for. I reply within 12 hours.</p>
            <button type="button" className="email" onClick={() => copy('email')} aria-label={`Copy email address ${DEVELOPER_PROFILE.email}`}>
              {DEVELOPER_PROFILE.email}{copied === 'email' ? <Check size={20} /> : <Copy size={20} />}
            </button>
            <p className="row links">
              <a href={DEVELOPER_PROFILE.githubUrl} target="_blank" rel="noreferrer">GitHub</a>
              <a href={DEVELOPER_PROFILE.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>
            </p>
            <p>{DEVELOPER_PROFILE.location.replace(' · ', ', ')}</p>
          </div>
          <form data-lift onSubmit={(e) => { e.preventDefault(); setSent(true); world.cheer++; location.href = mail; }}>
            <label htmlFor="contact-name">Your name</label><input {...field('name')} autoComplete="name" />
            <label htmlFor="contact-email">Your email</label><input {...field('email')} type="email" autoComplete="email" />
            <label htmlFor="contact-subject">What it's about</label><input {...field('subject')} placeholder="An AI pipeline, a 3D site, a role" />
            <label htmlFor="contact-message">Goals and timeline</label><textarea {...field('message')} rows={4} />
            <div className="row">
              <button className="button" type="submit">Write the email</button>
              <button type="button" className="text-button" onClick={(e) => { if (!e.currentTarget.form!.reportValidity()) return; world.cheer++; open(gmail, '_blank', 'noopener'); }}>Use Gmail instead</button>
            </div>
            {sent && <p role="status">Your email app should open with this filled in. Nothing happened? <button type="button" className="text-button" onClick={() => copy('message')}>{copied === 'message' ? 'Message copied' : 'Copy the message'}</button> and send it to {DEVELOPER_PROFILE.email}.</p>}
          </form>
        </div>
      </div>
    </section>
  );
};
