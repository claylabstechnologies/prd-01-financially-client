import { useEffect, useRef, useState } from 'react';
import { Cpu, Receipt, QrCode, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';

const STACK_CARDS = [
  {
    tag: '01 • AI + PYTHON ENGINE',
    title: '3-Tier Smart Quotations in 1.2 Seconds',
    desc: 'Stop spending hours formatting scope documents. Feed raw client requirements and your agency rate card—Financialy automatically generates Basic, Standard, and Enterprise packages.',
    bullets: ['Custom hourly/module rate cards', 'Instant timeline & GST calculation', '1-click branded PDF email dispatch'],
    icon: Cpu,
    gradient: 'from-slate-900 via-indigo-950 to-purple-950',
    accent: 'text-purple-300 bg-purple-500/20 border-purple-400/30',
    statLabel: 'Avg. Deal Size Lift',
    statValue: '+34%',
  },
  {
    tag: '02 • ZERO DOUBLE-ENTRY',
    title: 'Auto-Synced GST Invoices & Revisions',
    desc: 'Saving a quotation automatically creates a linked GST invoice. Whenever you revise project scope or deliverables, invoice totals, tax splits, and pending balances sync in real time.',
    bullets: ['Automatic CGST/SGST/IGST breakdown', 'Live partial payment ledger', 'Switchable designer PDF themes'],
    icon: Receipt,
    gradient: 'from-slate-900 via-blue-950 to-cyan-950',
    accent: 'text-blue-300 bg-blue-500/20 border-blue-400/30',
    statLabel: 'Admin Time Saved',
    statValue: '18 hrs/mo',
  },
  {
    tag: '03 • INSTANT SETTLEMENTS',
    title: 'Pre-Filled Scannable NPCI UPI QR Codes',
    desc: 'Eliminate manual UPI ID typing errors. Every invoice preview and vector PDF embeds a dynamic QR code pre-filled with the exact pending rupee amount.',
    bullets: ['Works with GPay, PhonePe & Paytm', 'Embedded directly inside PDF exports', '2.5x faster client invoice settlement'],
    icon: QrCode,
    gradient: 'from-slate-900 via-emerald-950 to-teal-950',
    accent: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/30',
    statLabel: 'Faster Collections',
    statValue: '2.5x',
  },
  {
    tag: '04 • ENTERPRISE GOVERNANCE',
    title: 'Mandatory Payment Proof Screenshot Audit',
    desc: 'Every partial or full payment entry requires a verified bank or UPI transaction screenshot—giving agency founders 100% audit clarity and zero accounting leakage.',
    bullets: ['Mandatory receipt image attachment', 'UTR reference & timestamp trail', 'Automated overdue email reminders'],
    icon: ShieldCheck,
    gradient: 'from-slate-900 via-slate-900 to-amber-950',
    accent: 'text-amber-300 bg-amber-500/20 border-amber-400/30',
    statLabel: 'Audit Accuracy',
    statValue: '100%',
  },
];

const StickyScrollCards = () => {
  const containerRef = useRef(null);
  const [cardTransforms, setCardTransforms] = useState([]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!containerRef.current) return;
      const cards = containerRef.current.querySelectorAll('[data-stack-card]');
      const nextTransforms = Array.from(cards).map((card, idx) => {
        const rect = card.getBoundingClientRect();
        const stickyTop = 96 + idx * 20;
        const nextCard = cards[idx + 1];

        if (!nextCard) return { scale: 1, brightness: 1 };

        const nextRect = nextCard.getBoundingClientRect();
        const overlap = Math.max(0, stickyTop + rect.height - nextRect.top);
        const progress = Math.min(1, overlap / (rect.height * 0.85));

        return {
          scale: Number((1 - progress * 0.045).toFixed(3)),
          brightness: Number((1 - progress * 0.22).toFixed(2)),
        };
      });

      setCardTransforms(nextTransforms);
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
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="py-24 px-6 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-blue-600">
          <Sparkles size={13} /> Deep Dive Platform Stack
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
          Scroll through the engine powering modern agencies
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          Four tightly integrated pillars working together in real time.
        </p>
      </div>

      {/* Sticky Stacking Container */}
      <div ref={containerRef} className="space-y-8 pb-12">
        {STACK_CARDS.map((card, idx) => {
          const Icon = card.icon;
          const tf = cardTransforms[idx] || { scale: 1, brightness: 1 };
          const stickyTop = 96 + idx * 20;

          return (
            <div
              key={card.tag}
              data-stack-card
              style={{
                top: `${stickyTop}px`,
                transform: `scale(${tf.scale})`,
                filter: `brightness(${tf.brightness})`,
              }}
              className={`sticky rounded-3xl bg-gradient-to-br ${card.gradient} text-white p-8 sm:p-11 border border-white/15 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.55)] transition-transform duration-150 ease-out origin-top`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-extrabold tracking-wider ${card.accent}`}
                  >
                    <Icon size={13} /> {card.tag}
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {card.desc}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    {card.bullets.map((b) => (
                      <span
                        key={b}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> {b}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Metric Card */}
                <div className="lg:col-span-4">
                  <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-white/10 flex items-center justify-center text-white mb-2">
                      <Icon size={24} />
                    </div>
                    <p className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
                      {card.statLabel}
                    </p>
                    <p className="text-4xl font-extrabold text-white">{card.statValue}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default StickyScrollCards;