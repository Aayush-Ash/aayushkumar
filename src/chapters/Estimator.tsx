import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { calm } from '../lib/env';
import { gsap, useReveals } from '../lib/motion';
import { safely } from '../three/Stage';
import { Totem } from '../three/Totem';
import { world } from '../three/World';

const BUILDS = [
  { id: 'flagship', title: 'Interactive brand site or 3D web', desc: 'React 19, Next.js, GSAP choreography and WebGL', min: 1500, max: 3000, weeks: [2, 4] },
  { id: 'agentic', title: 'Agentic AI and RAG workflow', desc: 'LangGraph multi-agent flows, tool calling and a FastAPI backend', min: 2500, max: 4800, weeks: [3, 6] },
  { id: 'vision', title: 'Computer vision and HUD', desc: 'YOLOv8 tracking, MediaPipe gestures and a live interface', min: 2000, max: 4000, weeks: [3, 5] },
  { id: 'sprint', title: 'Full-stack MVP and cloud audit', desc: 'TypeScript stack, Docker, Kubernetes and observability', min: 1500, max: 3500, weeks: [2, 4] },
];
const ADDONS = [
  { id: 'rag', label: 'Hybrid vector search with citations', detail: 'Semantic and keyword retrieval with verification checks', cost: 650 },
  { id: 'threejs', label: 'Custom 3D or WebGL canvas', detail: 'A hardware-accelerated scene or audio synthesis', cost: 750 },
  { id: 'realtime', label: 'Live WebSockets and telemetry', detail: 'Streaming channels and state synchronisation', cost: 550 },
  { id: 'devops', label: 'Docker, CI/CD and monitoring', detail: 'Automated pipelines and health alerts', cost: 500 },
];
const PACES = [
  { id: 'standard', label: 'Standard' },
  { id: 'urgent', label: 'Priority' },
  { id: 'retainer', label: 'Retainer' },
] as const;
type Pace = (typeof PACES)[number]['id'];

const money = (n: number) => `$${(Math.round(n / 50) * 50).toLocaleString('en-US')}`;

const Rolling: React.FC<{ value: number }> = ({ value }) => {
  const el = useRef<HTMLSpanElement>(null);
  const now = useRef({ v: value });
  useEffect(() => {
    const show = () => void (el.current && (el.current.textContent = money(now.current.v)));
    if (calm()) {
      now.current.v = value;
      show();
      return;
    }
    const t = gsap.to(now.current, { v: value, duration: 0.8, ease: 'power3.out', onUpdate: show });
    return () => void t.kill();
  }, [value]);
  return <span ref={el}>{money(value)}</span>;
};

export const Estimator: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const totem = useRef<Totem | null>(null);
  const [build, setBuild] = useState('agentic');
  const [pace, setPace] = useState<Pace>('standard');
  const [addons, setAddons] = useState<string[]>(['rag', 'devops']);
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  useReveals(ref);

  useEffect(() => {
    totem.current = safely(() => new Totem(host.current!));
    return () => {
      totem.current?.dispose();
      totem.current = null;
    };
  }, []);
  useEffect(() => totem.current?.set(build, ADDONS.filter((a) => addons.includes(a.id)).map((a) => a.id)), [build, addons]);

  const quote = useMemo(() => {
    const b = BUILDS.find((x) => x.id === build)!;
    const extra = ADDONS.filter((a) => addons.includes(a.id)).reduce((s, a) => s + a.cost, 0);
    const k = pace === 'urgent' ? 1.2 : 1;
    const [lo, hi] = pace === 'urgent' ? [Math.max(1, b.weeks[0] - 1), Math.max(2, b.weeks[1] - 1)] : b.weeks;
    return {
      title: b.title,
      min: Math.round(((b.min + extra) * k) / 100) * 100,
      max: Math.round(((b.max + extra) * k) / 100) * 100,
      time: pace === 'retainer' ? 'weekly sprint retainer' : `${lo} to ${hi} weeks`,
    };
  }, [build, pace, addons]);

  const brief = [
    'Hi Aayush,', '', 'I would like to commission a project:',
    `- Scope: ${quote.title}`,
    `- Pace: ${quote.time}`,
    `- Estimated budget: ${money(quote.min)} to ${money(quote.max)}`,
    `- Modules: ${ADDONS.filter((a) => addons.includes(a.id)).map((a) => a.label).join(', ') || 'None'}`,
    `- Contact: ${email || 'Not provided'}`, '',
    notes || 'Let us schedule a short scoping call.',
  ].join('\n');
  const mail = `mailto:${DEVELOPER_PROFILE.email}?subject=${encodeURIComponent(`Commission brief: ${quote.title}`)}&body=${encodeURIComponent(brief)}`;

  return (
    <section ref={ref} id="estimator" className="estimator" data-tone="light">
      <div className="wrap">
        <h2 data-rise>Stack up an estimate</h2>
        <div className="est-grid">
          <div className="est-left">
            <fieldset>
              <legend>What are we building?</legend>
              {BUILDS.map((b) => (
                <label key={b.id} className="choice">
                  <input type="radio" name="build" id={`build-${b.id}`} checked={build === b.id} onChange={() => setBuild(b.id)} />
                  <span><b>{b.title}</b>{b.desc}</span><em>from {money(b.min)}</em>
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Add modules</legend>
              {ADDONS.map((a) => (
                <label key={a.id} className="choice">
                  <input type="checkbox" id={`addon-${a.id}`} checked={addons.includes(a.id)} onChange={() => setAddons((x) => (x.includes(a.id) ? x.filter((i) => i !== a.id) : [...x, a.id]))} />
                  <span><b>{a.label}</b>{a.detail}</span><em>+${a.cost}</em>
                </label>
              ))}
            </fieldset>
            <fieldset className="paces">
              <legend>How fast?</legend>
              {PACES.map((p) => (
                <label key={p.id}><input type="radio" name="pace" id={`pace-${p.id}`} checked={pace === p.id} onChange={() => setPace(p.id)} /><span>{p.label}</span></label>
              ))}
            </fieldset>
          </div>
          <div className="est-right">
            <div ref={host} className="totem" />
            <p className="total" aria-hidden="true"><Rolling value={quote.min} /> to <Rolling value={quote.max} /></p>
            {/* The rolling digits would be read out frame by frame; this says the result once. */}
            <p className="sr-only" aria-live="polite">{money(quote.min)} to {money(quote.max)}</p>
            <p className="total-sub">{quote.time}, billed half at kickoff and half at launch. A ballpark, not a quote.</p>
            <form onSubmit={(e) => { e.preventDefault(); if (!ready) world.cheer++; setReady(true); }}>
              <label htmlFor="estimator-email">Your work email</label>
              <input id="estimator-email" type="email" required autoComplete="email" placeholder="founder@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <label htmlFor="estimator-notes">Goals (optional)</label>
              <textarea id="estimator-notes" rows={2} placeholder="Launch date, reference links, technical requirements" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <button className="button" type="submit">Write my brief</button>
            </form>
            {ready && (
              <div className="ready" role="status">
                <p>Your brief is written. Nothing has been sent yet: email it, or copy it to {DEVELOPER_PROFILE.email}.</p>
                <div className="row">
                  <a className="button" href={mail}><Mail size={16} /> Open in email</a>
                  <button type="button" className="text-button" onClick={() => void navigator.clipboard.writeText(brief).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => {})}>
                    {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy brief'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
