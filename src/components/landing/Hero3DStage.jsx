import { useState, useRef } from 'react';
import {
  TrendingUp,
  Cpu,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

const Hero3DStage = () => {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 6, ry: -10 });

  const handleMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 18).toFixed(2)),
      ry: Number((nx * 22).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 6, ry: -10 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[460px] flex items-center justify-center perspective-1200 select-none"
    >
      {/* Ambient 3D Orbital Halo */}
      <div className="pointer-events-none absolute w-[420px] h-[420px] rounded-full border border-blue-400/25 animate-orbit-3d" />
      <div className="pointer-events-none absolute w-[330px] h-[330px] rounded-full border border-emerald-400/20 animate-orbit-3d" />

      {/* Main 3D Transform Container */}
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="relative w-full max-w-md preserve-3d transition-transform duration-300 ease-out"
      >
        {/* LAYER 1 (Base Z=0): Main Financial Command Dashboard */}
        <div
          style={{ transform: 'translateZ(0px)' }}
          className="rounded-3xl bg-slate-900/90 backdrop-blur-xl border border-white/15 p-6 shadow-[0_25px_70px_-15px_rgba(37,99,235,0.45)] space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Live Agency Cashflow
              </p>
              <p className="text-3xl font-extrabold text-white mt-0.5">₹12,84,500</p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <TrendingUp size={13} /> +38.4%
            </span>
          </div>

          {/* Animated Mini Revenue Bars */}
          <div className="grid grid-cols-7 gap-2 items-end h-20 pt-2">
            {[42, 58, 50, 75, 68, 90, 100].map((h, idx) => (
              <div key={idx} className="w-full h-full flex items-end">
                <div
                  style={{ height: `${h}%` }}
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    idx === 6
                      ? 'bg-gradient-to-t from-blue-500 to-emerald-400 shadow-lg shadow-emerald-400/30'
                      : 'bg-white/15'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Active Invoices List */}
          <div className="space-y-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">FinTech Mobile Platform</p>
                <p className="text-[11px] text-slate-400">Enterprise Tier • GST Auto-Synced</p>
              </div>
              <span className="text-xs font-extrabold text-emerald-300">₹3,20,000</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Cloud ERP Modernization</p>
                <p className="text-[11px] text-slate-400">Pro Tier • UPI QR Embedded</p>
              </div>
              <span className="text-xs font-extrabold text-blue-300">₹1,65,000</span>
            </div>
          </div>
        </div>

        {/* LAYER 2 (Elevated Z=45px Top-Left): Python 3-Tier Engine Pill */}
        <div
          style={{ transform: 'translateZ(48px)' }}
          className="animate-float-z absolute -top-7 -left-6 sm:-left-10 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600/95 to-purple-600/95 backdrop-blur-md border border-white/25 shadow-2xl flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-white shrink-0">
            <Cpu size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-white flex items-center gap-1">
              Python Quote Engine <Sparkles size={12} className="text-amber-300" />
            </p>
            <p className="text-[10px] text-indigo-100">3-Tier Proposal generated in 1.2s</p>
          </div>
        </div>

        {/* LAYER 3 (Elevated Z=70px Bottom-Right): Scannable UPI QR & Proof Card */}
        <div
          style={{ transform: 'translateZ(72px)' }}
          className="absolute -bottom-7 -right-4 sm:-right-8 px-4 py-3 rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-emerald-400/35 shadow-2xl flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
            <QrCode size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-white flex items-center gap-1">
              UPI QR & Proof Verified <CheckCircle2 size={12} className="text-emerald-400" />
            </p>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <ShieldCheck size={11} className="text-blue-400" /> Zero-leakage payment audit
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero3DStage;