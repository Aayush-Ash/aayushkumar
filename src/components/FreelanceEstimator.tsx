import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { Check, Copy, Mail } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

const PROJECT_OPTIONS = [
  {
    id: 'flagship',
    title: 'Interactive Brand Site / 3D Web',
    desc: 'React 19, Next.js, Motion / GSAP choreography & WebGL',
    minCost: 1500,
    maxCost: 3000,
    weeks: [2, 4] as [number, number],
  },
  {
    id: 'agentic',
    title: 'Agentic AI & RAG Workflow',
    desc: 'LangGraph multi-agent DAGs, tool calling & FastAPI backend',
    minCost: 2500,
    maxCost: 4800,
    weeks: [3, 6] as [number, number],
  },
  {
    id: 'vision',
    title: 'Computer Vision & Perception HUD',
    desc: 'YOLOv8 object tracking, MediaPipe gestures & live UI',
    minCost: 2000,
    maxCost: 4000,
    weeks: [3, 5] as [number, number],
  },
  {
    id: 'sprint',
    title: 'Full-Stack MVP & Cloud Audit',
    desc: 'TypeScript stack, Docker, Kubernetes & observability sprint',
    minCost: 1500,
    maxCost: 3500,
    weeks: [2, 4] as [number, number],
  },
];

const ADDON_OPTIONS = [
  {
    id: 'rag',
    label: 'Hybrid Vector Search & Citation Guardrails',
    detail: 'Semantic + keyword retrieval with verification checks',
    cost: 650,
  },
  {
    id: 'threejs',
    label: 'Custom 3D / WebGL Interactive Canvas',
    detail: 'Hardware-accelerated 60 FPS scene or audio synthesis',
    cost: 750,
  },
  {
    id: 'realtime',
    label: 'Real-Time WebSockets & Live Telemetry',
    detail: 'Sub-25ms streaming channels and state synchronization',
    cost: 550,
  },
  {
    id: 'devops',
    label: 'Docker, CI/CD & Prometheus Observability',
    detail: 'Multi-stage builds, automated pipelines & health alerts',
    cost: 500,
  },
];

export const FreelanceEstimator: React.FC = () => {
  const [projectType, setProjectType] = useState<string>('agentic');
  const [timeline, setTimeline] = useState<'urgent' | 'standard' | 'retainer'>('standard');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['rag', 'devops']);
  const [clientEmail, setClientEmail] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  const [draftReady, setDraftReady] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const base =
      PROJECT_OPTIONS.find((p) => p.id === projectType) || PROJECT_OPTIONS[0];
    const addonCost = selectedAddons.reduce((sum, id) => {
      const found = ADDON_OPTIONS.find((a) => a.id === id);
      return sum + (found ? found.cost : 0);
    }, 0);

    const paceMultiplier = timeline === 'urgent' ? 1.2 : 1;
    const minTotal = Math.round(((base.minCost + addonCost) * paceMultiplier) / 100) * 100;
    const maxTotal = Math.round(((base.maxCost + addonCost) * paceMultiplier) / 100) * 100;

    const turnaround =
      timeline === 'urgent'
        ? `${Math.max(1, base.weeks[0] - 1)} — ${Math.max(2, base.weeks[1] - 1)} Weeks`
        : timeline === 'retainer'
        ? 'Weekly Sprint Retainer'
        : `${base.weeks[0]} — ${base.weeks[1]} Weeks`;

    return {
      baseTitle: base.title,
      minTotal,
      maxTotal,
      turnaround,
    };
  }, [projectType, timeline, selectedAddons]);

  const proposalBody = useMemo(() => {
    const addonsText =
      ADDON_OPTIONS.filter((a) => selectedAddons.includes(a.id))
        .map((a) => a.label)
        .join(', ') || 'None';

    return (
      `Hi Aayush,\n\nI would like to commission a project:\n` +
      `- Scope: ${estimate.baseTitle}\n` +
      `- Pace: ${estimate.turnaround}\n` +
      `- Estimated Budget Range: $${estimate.minTotal.toLocaleString()} – $${estimate.maxTotal.toLocaleString()}\n` +
      `- Capabilities: ${addonsText}\n` +
      `- Contact Email: ${clientEmail || 'Not provided'}\n\n` +
      `Notes:\n${projectBrief || 'Let us schedule a brief scoping call.'}\n`
    );
  }, [estimate, selectedAddons, clientEmail, projectBrief]);

  const mailtoHref = `mailto:${DEVELOPER_PROFILE.email}?subject=${encodeURIComponent(
    `Commission Brief: ${estimate.baseTitle}`
  )}&body=${encodeURIComponent(proposalBody)}`;

  const handlePrepareBrief = (e: React.FormEvent) => {
    e.preventDefault();
    setDraftReady(true);
    try {
      confetti({
        particleCount: 65,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#7D5722', '#F6F1E7', '#D6B37C'],
      });
    } catch {
      // ignore
    }
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(proposalBody);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  return (
    <section
      id="estimator"
      className="py-20 md:py-28 bg-[#070606] border-b border-[#D6B37C]/[0.1] relative"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
              07. Interactive Scope Planner
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F6F1E7] tracking-tight [text-wrap:balance]">
              Estimate Scope &amp;{' '}
              <em className="italic font-normal text-[#D6B37C]">
                Investment
              </em>
            </h2>
            <p className="text-sm sm:text-base text-[#F6F1E7]/65 mt-2.5">
              Configure your deliverables to see a transparent ballpark investment and delivery window, then generate a ready-to-send commission brief.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="text-xs font-mono text-[#D6B37C] mb-3">
                1. Core Build Type
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_OPTIONS.map((opt) => {
                  const active = projectType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setProjectType(opt.id)}
                      className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1C1814] border-[#D6B37C] ring-1 ring-[#D6B37C]/35'
                          : 'bg-[#100E0C] border-[#D6B37C]/20 hover:border-[#D6B37C]/60'
                      }`}
                    >
                      <div className="font-semibold text-sm text-[#F6F1E7] mb-1">
                        {opt.title}
                      </div>
                      <div className="text-xs text-[#F6F1E7]/60 leading-relaxed mb-2">
                        {opt.desc}
                      </div>
                      <div className="text-[11px] font-mono text-[#EEDCC0] tabular-nums">
                        From ${opt.minCost.toLocaleString()}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-mono text-[#D6B37C] mb-3">
                2. Delivery Pace
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'urgent', label: 'Priority Sprint' },
                  { id: 'standard', label: 'Standard Pace' },
                  { id: 'retainer', label: 'Ongoing Retainer' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setTimeline(item.id as 'urgent' | 'standard' | 'retainer')
                    }
                    className={`py-3 px-3 rounded-xl text-xs font-medium border text-center transition-colors cursor-pointer whitespace-nowrap ${
                      timeline === item.id
                        ? 'bg-[#7D5722] text-[#F6F1E7] border-[#D6B37C]'
                        : 'bg-[#100E0C] text-[#F6F1E7]/75 border-[#D6B37C]/20 hover:border-[#D6B37C]/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-mono text-[#D6B37C] mb-3">
                3. Optional Modules
              </div>
              <div className="space-y-2.5">
                {ADDON_OPTIONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#1C1814] border-[#D6B37C]/70'
                          : 'bg-[#100E0C] border-[#D6B37C]/20 hover:border-[#D6B37C]/50'
                      }`}
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-semibold text-[#F6F1E7]">
                          {addon.label}
                        </div>
                        <div className="text-[11px] text-[#F6F1E7]/60">
                          {addon.detail}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono text-[#EEDCC0] tabular-nums">
                          +${addon.cost}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            checked
                              ? 'bg-[#7D5722] border-[#D6B37C] text-[#F6F1E7]'
                              : 'border-[#D6B37C]/30'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl p-6 sm:p-8 bg-[#100E0C] border border-[#D6B37C]/30 shadow-xl">
            <div className="text-xs font-mono text-[#D6B37C] mb-1">
              Live Estimate
            </div>
            <div className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F6F1E7] tabular-nums mb-1">
              ${estimate.minTotal.toLocaleString()} — ${estimate.maxTotal.toLocaleString()}
            </div>
            <div className="text-xs font-mono text-[#EEDCC0] mb-6">
              {estimate.turnaround} · 50/50 Milestone Billing
            </div>

            <div className="space-y-3 mb-6 pb-6 border-y border-[#D6B37C]/15 pt-4 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#F6F1E7]/60">Build:</span>
                <span className="font-semibold text-right text-[#F6F1E7]">{estimate.baseTitle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#F6F1E7]/60">Modules:</span>
                <span className="font-mono text-xs text-right tabular-nums text-[#F6F1E7]">
                  {selectedAddons.length} selected
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#F6F1E7]/60">Warranty:</span>
                <span className="font-medium text-[#F6F1E7]">30 days post-launch included</span>
              </div>
            </div>

            <form onSubmit={handlePrepareBrief} className="space-y-4">
              <div>
                <label
                  htmlFor="estimator-email"
                  className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                >
                  Your Work Email
                </label>
                <input
                  id="estimator-email"
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="founder@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                />
              </div>

              <div>
                <label
                  htmlFor="estimator-notes"
                  className="block text-xs font-mono text-[#D6B37C] mb-1.5"
                >
                  Brief Goals (Optional)
                </label>
                <textarea
                  id="estimator-notes"
                  rows={3}
                  value={projectBrief}
                  onChange={(e) => setProjectBrief(e.target.value)}
                  placeholder="Share target launch date, reference links, or key technical requirements..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070606] border border-[#D6B37C]/20 text-[#F6F1E7] placeholder-[#F6F1E7]/35 text-xs sm:text-sm focus:outline-none focus:border-[#D6B37C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#7D5722] hover:bg-[#D6B37C] hover:text-[#070606] text-xs font-semibold text-[#F6F1E7] transition-colors cursor-pointer shadow-md"
              >
                Generate Commission Brief
              </button>
            </form>

            {draftReady && (
              <div className="mt-5 p-4 rounded-xl bg-[#070606] border border-[#D6B37C]/40 space-y-3">
                <div className="text-xs font-semibold text-[#F6F1E7] flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#D6B37C]" />
                  <span>Brief prepared for {DEVELOPER_PROFILE.email}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={mailtoHref}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#7D5722] hover:bg-[#D6B37C] hover:text-[#070606] text-[#F6F1E7] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Email Draft</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="py-2 px-3 rounded-lg border border-[#D6B37C]/30 hover:border-[#D6B37C] text-[#F6F1E7] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedBrief ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D6B37C]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Brief</span>
                      </>
                    )}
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
