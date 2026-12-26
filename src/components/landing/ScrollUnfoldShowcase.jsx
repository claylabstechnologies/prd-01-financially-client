import { useEffect, useRef, useState } from 'react';
import {
  Cpu,
  Receipt,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  FileText,
  IndianRupee,
} from 'lucide-react';

const STAGES = [
  {
    id: 0,
    badge: 'STAGE 01 • PYTHON ESTIMATION ENGINE',
    title: 'Raw Brief → 3-Tier Proposal in 1.2s',
    accent: 'from-purple-500 to-indigo-500',
    glow: 'rgba(139, 92, 246, 0.35)',
    leftCard: {
      title: 'Rate Card Applied',
      value: '₹1,800 / hr',
      sub: 'React + Node + Python Stack',
    },
    rightCard: {
      title: 'Win-Rate Boost',
      value: '+34% Lift',
      sub: 'Clients pick Standard/Pro tier',
    },
  },
  {
    id: 1,
    badge: 'STAGE 02 • REAL-TIME SYNC',
    title: 'Auto-Synced GST Invoice & Tax Split',
    accent: 'from-blue-500 to-cyan-500',
    glow: 'rgba(37, 99, 235, 0.35)',
    leftCard: {
      title: 'GST Auto-Calculated',
      value: '18% IGST',
      sub: 'Zero manual spreadsheet math',
    },
    rightCard: {
      title: 'Vector PDF Ready',
      value: '1-Click Send',
      sub: 'Branded logo & terms attached',
    },
  },
  {
    id: 2,
    badge: 'STAGE 03 • ZERO-LEAKAGE SETTLEMENT',
    title: 'Scannable UPI QR & Proof Verification',
    accent: 'from-emerald-500 to-teal-500',
    glow: 'rgba(16, 185, 129, 0.35)',
    leftCard: {
      title: 'NPCI UPI QR',
      value: 'Pre-Filled ₹',
      sub: 'GPay / PhonePe / Paytm ready',
    },
    rightCard: {
      title: 'Audit Trail',
      value: 'Proof Locked',
      sub: 'Screenshot verified on ledger',
    },
  },
];

const ScrollUnfoldShowcase = () => {
  const sectionRef = useRef(null);
  const [unfoldProgress, setUnfoldProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;

      // 1. Unfold AS the section enters viewport (from 85% down the screen to top 10%)
      const enterStart = vh * 0.85;
      const enterEnd = vh * 0.08;
      const rawUnfold = (enterStart - rect.top) / (enterStart - enterEnd);
      setUnfoldProgress(Math.max(0, Math.min(1, rawUnfold)));

      // 2. Morph stages while pinned in sticky view
      const stickyTravel = rect.height - vh;
      if (stickyTravel > 0) {
        const rawStage = -rect.top / stickyTravel;
        setStageProgress(Math.max(0, Math.min(1, rawStage)));
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Smooth ease-out curve for the 3D unfold
  const easedUnfold = 1 - Math.pow(1 - unfoldProgress, 3);
  const rotateX = Number(((1 - easedUnfold) * 28).toFixed(2));
  const scale = Number((0.86 + easedUnfold * 0.14).toFixed(3));
  const translateY = Number(((1 - easedUnfold) * 40).toFixed(1));

  // Satellite cards slide in right as unfold finishes
  const satelliteReveal = Math.max(0, Math.min(1, (unfoldProgress - 0.35) / 0.65));
  const leftOffset = Number(((1 - satelliteReveal) * -60).toFixed(1));
  const rightOffset = Number(((1 - satelliteReveal) * 60).toFixed(1));

  // Active morph stage during sticky scroll
  const activeStageIdx = stageProgress < 0.36 ? 0 : stageProgress < 0.72 ? 1 : 2;
  const stage = STAGES[activeStageIdx];

  return (
    <section
      ref={sectionRef}
      className="relative h-[210vh] bg-slate-950 text-white"
    >
      {/* Sticky Full-Screen 3D Theater */}
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Dynamic Ambient Glow */}
        <div
          style={{ backgroundColor: stage.glow }}
          className="pointer-events-none absolute w-[620px] h-[620px] rounded-full blur-[150px] transition-colors duration-700"
        />

        {/* Top Dynamic Stage Header */}
        <div
          style={{
            opacity: Math.max(0.25, easedUnfold),
            transform: `translateY(${(1 - easedUnfold) * 20}px)`,
          }}
          className="relative z-20 text-center max-w-2xl mb-8 space-y-2 transition-transform duration-150 ease-out"
        >
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold tracking-wider bg-gradient-to-r ${stage.accent} text-white shadow-lg transition-all duration-500`}
          >
            <Sparkles size={12} /> {stage.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {stage.title}
          </h2>
        </div>

        {/* 3D Perspective Unfolding Mainframe */}
        <div
          style={{ perspective: '1400px' }}
          className="relative z-10 w-full max-w-4xl flex items-center justify-center"
        >
          {/* Left Floating Satellite Card */}
          <div
            style={{
              opacity: satelliteReveal,
              transform: `translate3d(${leftOffset}px, -20px, 60px) rotateY(8deg)`,
            }}
            className="hidden lg:block absolute -left-14 top-10 z-30 w-56 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/15 shadow-2xl transition-all duration-200"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {stage.leftCard.title}
            </p>
            <p className="text-xl font-extrabold text-white mt-1">{stage.leftCard.value}</p>
            <p className="text-[11px] text-emerald-300 mt-1">{stage.leftCard.sub}</p>
          </div>

          {/* Right Floating Satellite Card */}
          <div
            style={{
              opacity: satelliteReveal,
              transform: `translate3d(${rightOffset}px, 25px, 60px) rotateY(-8deg)`,
            }}
            className="hidden lg:block absolute -right-14 bottom-10 z-30 w-56 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/15 shadow-2xl transition-all duration-200"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {stage.rightCard.title}
            </p>
            <p className="text-xl font-extrabold text-emerald-300 mt-1">{stage.rightCard.value}</p>
            <p className="text-[11px] text-slate-300 mt-1">{stage.rightCard.sub}</p>
          </div>

          {/* Central Unfolding Glass Workspace */}
          <div
            style={{
              opacity: Math.max(0.35, easedUnfold),
              transform: `rotateX(${rotateX}deg) scale(${scale}) translateY(${translateY}px)`,
              transformStyle: 'preserve-3d',
            }}
            className="w-full rounded-3xl bg-slate-900/95 backdrop-blur-2xl border border-white/15 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.85)] overflow-hidden will-change-transform"
          >
            {/* Browser Top Chrome */}
            <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                <span className="ml-3 text-[11px] font-mono text-slate-400">
                  app.financialy.in / live-workspace
                </span>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> LIVE SYNC
              </span>
            </div>

            {/* Dynamic Screen Body Based on Scroll Stage */}
            <div className="p-6 sm:p-8 min-h-[300px] flex flex-col justify-between">
              {activeStageIdx === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-up">
                  {[
                    {
                      tier: 'Basic MVP',
                      price: '₹45,000',
                      time: '2 Weeks',
                      highlight: false,
                    },
                    {
                      tier: 'Standard Pro',
                      price: '₹95,000',
                      time: '4 Weeks',
                      highlight: true,
                    },
                    {
                      tier: 'Enterprise Scale',
                      price: '₹1,85,000',
                      time: '6 Weeks',
                      highlight: false,
                    },
                  ].map((pkg) => (
                    <div
                      key={pkg.tier}
                      className={`p-5 rounded-2xl border transition-all ${
                        pkg.highlight
                          ? 'bg-gradient-to-b from-purple-600/30 to-indigo-600/10 border-purple-400/60 shadow-lg'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-300">{pkg.tier}</span>
                        {pkg.highlight && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-purple-500 text-white">
                            AI Pick
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-3">{pkg.price}</p>
                      <p className="text-xs text-slate-400 mt-1">Delivery: {pkg.time}</p>
                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-1.5 text-[11px] text-emerald-300">
                        <Cpu size={13} /> Rate card matched
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeStageIdx === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center animate-fade-up">
                  <div className="md:col-span-7 space-y-3">
                    <div className="flex items-center gap-2 text-blue-300 text-xs font-bold">
                      <FileText size={15} /> INVOICE #INV-2026-084 • AUTO-GENERATED
                    </div>
                    <h4 className="text-xl font-bold">Full-Stack SaaS Web Application</h4>
                    <div className="space-y-2 text-xs text-slate-300 bg-white/5 p-4 rounded-2xl border border-white/10">
                      <div className="flex justify-between">
                        <span>UI/UX & Frontend Architecture</span>
                        <span className="font-bold">₹45,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Node.js API & Database Setup</span>
                        <span className="font-bold">₹50,000</span>
                      </div>
                      <div className="flex justify-between text-blue-300 pt-2 border-t border-white/10">
                        <span>GST (18%)</span>
                        <span className="font-bold">₹17,100</span>
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-5 p-5 rounded-2xl bg-blue-500/15 border border-blue-400/30 text-center space-y-2">
                    <Receipt size={28} className="mx-auto text-blue-300" />
                    <p className="text-xs text-slate-300">Grand Total Billed</p>
                    <p className="text-3xl font-extrabold text-white">₹1,12,100</p>
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                      Synced with Quotation
                    </span>
                  </div>
                </div>
              )}

              {activeStageIdx === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center animate-fade-up">
                  <div className="md:col-span-7 space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                      <ShieldCheck size={14} /> PAYMENT PROOF VERIFIED
                    </div>
                    <h4 className="text-xl font-bold">₹1,12,100 Settled via UPI QR</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Client scanned the embedded invoice QR code. UTR receipt screenshot uploaded and verified—ledger balance automatically updated to ₹0.
                    </p>
                    <div className="flex items-center gap-4 pt-1 text-xs text-emerald-300 font-semibold">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 size={14} /> Screenshot Attached
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp size={14} /> MRR Updated
                      </span>
                    </div>
                  </div>
                  <div className="md:col-span-5 p-5 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex flex-col items-center justify-center text-center space-y-2">
                    <div className="w-16 h-16 rounded-2xl bg-white text-slate-950 flex items-center justify-center shadow-lg">
                      <QrCode size={38} />
                    </div>
                    <p className="text-xs font-bold text-white flex items-center gap-1">
                      <IndianRupee size={13} /> Status: PAID IN FULL
                    </p>
                  </div>
                </div>
              )}

              {/* Bottom Scroll Scrub Progress Track */}
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div className="flex gap-2">
                  {STAGES.map((s, idx) => (
                    <span
                      key={s.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeStageIdx ? 'w-10 bg-blue-400' : 'w-3 bg-white/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  Scroll to switch stages ({Math.round(stageProgress * 100)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ScrollUnfoldShowcase;