import { useEffect, useRef, useState } from 'react';
import {
  Cpu,
  QrCode,
  ShieldCheck,
  BellRing,
  Palette,
  Lock,
  Sparkles,
  FileCheck2,
} from 'lucide-react';

const ROW_ONE = [
  {
    icon: Cpu,
    title: 'Python 3-Tier Engine',
    metric: '1.2s Generation',
    desc: 'Instant Basic, Standard & Enterprise scoping from raw briefs.',
    color: 'text-purple-400 bg-purple-500/15 border-purple-400/25',
  },
  {
    icon: QrCode,
    title: 'Pre-Filled UPI QR',
    metric: '2.5x Faster Pay',
    desc: 'Dynamic NPCI QR embedded inside vector PDFs & previews.',
    color: 'text-emerald-400 bg-emerald-500/15 border-emerald-400/25',
  },
  {
    icon: ShieldCheck,
    title: 'Mandatory Proof Upload',
    metric: 'Zero Fake Entries',
    desc: 'Every payment settlement requires verified receipt proof.',
    color: 'text-amber-400 bg-amber-500/15 border-amber-400/25',
  },
  {
    icon: FileCheck2,
    title: 'Auto-Synced GST Ledger',
    metric: '100% Accuracy',
    desc: 'Quotation edits automatically recalculate linked invoices.',
    color: 'text-blue-400 bg-blue-500/15 border-blue-400/25',
  },
];

const ROW_TWO = [
  {
    icon: Palette,
    title: 'PDF Theme Marketplace',
    metric: 'Designer Layouts',
    desc: 'Unlock bespoke quotation & invoice themes on demand.',
    color: 'text-pink-400 bg-pink-500/15 border-pink-400/25',
  },
  {
    icon: BellRing,
    title: 'Automated Follow-Ups',
    metric: 'Zero Awkward Chasing',
    desc: 'Scheduled overdue reminders with attached PDF invoices.',
    color: 'text-cyan-400 bg-cyan-500/15 border-cyan-400/25',
  },
  {
    icon: Lock,
    title: 'Multi-Tenant Isolation',
    metric: 'Enterprise Grade',
    desc: 'Dedicated workspace partition with 6-digit OTP security.',
    color: 'text-indigo-400 bg-indigo-500/15 border-indigo-400/25',
  },
  {
    icon: Sparkles,
    title: 'Custom Agency Rate Card',
    metric: 'Tailored Margins',
    desc: 'Configure hourly rates, GSTIN & preferred tech stacks.',
    color: 'text-teal-400 bg-teal-500/15 border-teal-400/25',
  },
];

const VelocityScrollShowcase = () => {
  const wrapperRef = useRef(null);
  const lastScrollY = useRef(0);
  const [offset, setOffset] = useState(0);
  const [skew, setSkew] = useState(0);

  useEffect(() => {
    let ticking = false;
    let resetTimer;

    const handleScroll = () => {
      if (!wrapperRef.current) return;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      lastScrollY.current = currentY;

      const rect = wrapperRef.current.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const distanceFromCenter = rect.top + rect.height / 2 - viewportCenter;

      // Smooth opposing horizontal translation
      const nextOffset = Math.max(-180, Math.min(180, distanceFromCenter * 0.22));
      const nextSkew = Math.max(-3.5, Math.min(3.5, delta * 0.08));

      setOffset(Number(nextOffset.toFixed(1)));
      setSkew(Number(nextSkew.toFixed(2)));

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => setSkew(0), 120);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(resetTimer);
    };
  }, []);

  return (
    <section
      ref={wrapperRef}
      className="py-24 bg-slate-950 text-white border-y border-white/10 overflow-hidden select-none"
    >
      <div className="max-w-7xl mx-auto px-6 text-center mb-12">
        <span className="text-xs font-extrabold uppercase tracking-widest text-blue-400">
          Built For Speed
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
          Every tool your agency needs, moving in sync
        </h2>
      </div>

      <div className="space-y-6">
        {/* ROW 1: Glides Left on Scroll */}
        <div
          style={{
            transform: `translate3d(${-offset}px, 0, 0) skewX(${skew}deg)`,
          }}
          className="flex gap-6 justify-center transition-transform duration-150 ease-out will-change-transform"
        >
          {[...ROW_ONE, ...ROW_ONE].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={`r1-${idx}`}
                className="w-80 shrink-0 p-6 rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 backdrop-blur-md transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.color}`}
                  >
                    <Icon size={19} />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                    {card.metric}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{card.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>

        {/* ROW 2: Glides Right on Scroll */}
        <div
          style={{
            transform: `translate3d(${offset}px, 0, 0) skewX(${-skew}deg)`,
          }}
          className="flex gap-6 justify-center transition-transform duration-150 ease-out will-change-transform"
        >
          {[...ROW_TWO, ...ROW_TWO].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={`r2-${idx}`}
                className="w-80 shrink-0 p-6 rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 backdrop-blur-md transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.color}`}
                  >
                    <Icon size={19} />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                    {card.metric}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{card.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default VelocityScrollShowcase;