import { useState } from 'react';
import { Calculator, Clock, IndianRupee, TrendingUp, ArrowRight } from 'lucide-react';

const formatINR = (amount) => `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;

const RoiCalculator = () => {
  const [quotesPerMonth, setQuotesPerMonth] = useState(15);
  const [avgProjectValue, setAvgProjectValue] = useState(65000);

  // Realistic agency efficiency gains
  const hoursSavedMonthly = Math.round(quotesPerMonth * 2.4); // ~2.4 hrs saved per quote+invoice+followup
  const extraDealsClosed = Math.max(1, Math.round(quotesPerMonth * 0.12)); // 12% higher win-rate via 3-tier proposals
  const additionalAnnualRevenue = extraDealsClosed * avgProjectValue * 12;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-8 sm:p-10 border border-white/10 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Sliders */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/25 text-blue-200 text-xs font-semibold">
            <Calculator size={13} /> Agency ROI & Time-Saved Estimator
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            See how much time & revenue Financialy unlocks for your team
          </h3>

          {/* Slider 1 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Proposals & Invoices Sent / Month</span>
              <span className="text-blue-300 font-bold text-sm">{quotesPerMonth} deals / mo</span>
            </div>
            <input
              type="range"
              min="5"
              max="80"
              step="1"
              value={quotesPerMonth}
              onChange={(e) => setQuotesPerMonth(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Slider 2 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Average Project Ticket Size</span>
              <span className="text-emerald-300 font-bold text-sm">{formatINR(avgProjectValue)}</span>
            </div>
            <input
              type="range"
              min="15000"
              max="300000"
              step="5000"
              value={avgProjectValue}
              onChange={(e) => setAvgProjectValue(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Right Live Output Cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center mb-3">
              <Clock size={18} />
            </div>
            <p className="text-xs text-slate-300">Admin Time Saved</p>
            <p className="text-2xl font-extrabold mt-1">{hoursSavedMonthly} hrs / mo</p>
            <p className="text-[11px] text-slate-400 mt-1">Zero manual Excel & PDF formatting</p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center mb-3">
              <TrendingUp size={18} />
            </div>
            <p className="text-xs text-slate-300">3-Tier Proposal Lift</p>
            <p className="text-2xl font-extrabold mt-1">+{extraDealsClosed} deals / mo</p>
            <p className="text-[11px] text-slate-400 mt-1">Clients upgrade to Standard/Enterprise</p>
          </div>

          <div className="sm:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-300 uppercase tracking-wider flex items-center gap-1">
                <IndianRupee size={13} /> Estimated Annual Revenue Lift
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                {formatINR(additionalAnnualRevenue)}
              </p>
            </div>
            <a
              href="#pricing"
              className="px-4 py-2.5 bg-white text-slate-950 hover:bg-blue-50 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow"
            >
              Unlock Now <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoiCalculator;