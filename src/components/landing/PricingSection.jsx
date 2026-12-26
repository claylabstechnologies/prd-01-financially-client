import { useState, useEffect, useMemo } from 'react';
import { Check, Sparkles, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import API from '../../services/api';
import SubscriptionCheckoutModal from './SubscriptionCheckoutModal';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const getYearlySavingsPct = (plan) => {
  const m = Number(plan?.monthlyPrice || 0);
  const y = Number(plan?.yearlyPrice || 0);
  if (plan?.billingType === 'one_time' || m <= 0 || y <= 0 || y >= m * 12) return 0;
  return Math.round(((m * 12 - y) / (m * 12)) * 100);
};

const PricingSection = ({ id = 'pricing' }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);

  const fetchPlans = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await API.get('/subscriptions/public');
      setPlans(res.data?.plans || []);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load pricing plans right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const maxSavingsPct = useMemo(() => {
    return plans.reduce((max, p) => Math.max(max, getYearlySavingsPct(p)), 0);
  }, [plans]);

  const hasRecurringPlans = plans.some((p) => p.billingType !== 'one_time');

  return (
    <section id={id} className="py-16 sm:py-24 px-4 sm:px-6 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
            <Sparkles size={13} /> Transparent INR Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Simple Plans Built for Agencies & Freelancers
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Instant workspace provisioning with smart quotations, UPI QR invoices, and client portals.
          </p>

          {/* Monthly / Yearly Toggle */}
          {hasRecurringPlans && (
            <div className="inline-flex items-center p-1 mt-4 rounded-2xl bg-gray-200/80 border border-gray-200">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Yearly
                {maxSavingsPct > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">
                    Save up to {maxSavingsPct}%
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-3xl bg-gray-200/70 animate-pulse" />
            ))}
          </div>
        ) : loadError ? (
          <div className="max-w-md mx-auto p-6 rounded-2xl bg-white border border-red-200 text-center space-y-3">
            <AlertCircle size={26} className="mx-auto text-red-500" />
            <p className="text-sm text-gray-700">{loadError}</p>
            <button
              type="button"
              onClick={fetchPlans}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => {
              const isOneTime = plan.billingType === 'one_time';
              const price = Number(
                isOneTime
                  ? plan.oneTimePrice
                  : billingCycle === 'yearly'
                  ? plan.yearlyPrice
                  : plan.monthlyPrice
              );
              const isPopular = plan.badge?.toLowerCase().includes('popular');
              const savingsPct = getYearlySavingsPct(plan);

              return (
                <div
                  key={plan._id}
                  className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all ${
                    isPopular
                      ? 'bg-slate-900 text-white border-2 border-blue-500 shadow-xl md:-translate-y-2'
                      : 'bg-white text-gray-900 border border-gray-200 shadow-sm hover:border-gray-300'
                  }`}
                >
                  {plan.badge && (
                    <span
                      className={`absolute -top-3 left-6 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide shadow-sm ${
                        isOneTime
                          ? 'bg-amber-400 text-amber-950'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}

                  <div>
                    <h3 className="text-xl font-extrabold">{plan.name}</h3>
                    {plan.tagline && (
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          isPopular ? 'text-slate-300' : 'text-gray-500'
                        }`}
                      >
                        {plan.tagline}
                      </p>
                    )}

                    <div className="mt-6 mb-6">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl font-extrabold">
                          {price === 0 ? 'Free' : formatINR(price)}
                        </span>
                        {price > 0 && (
                          <span
                            className={`text-xs font-semibold ${
                              isPopular ? 'text-slate-400' : 'text-gray-500'
                            }`}
                          >
                            {isOneTime
                              ? 'one-time'
                              : billingCycle === 'yearly'
                              ? '/ year'
                              : '/ month'}
                          </span>
                        )}
                      </div>

                      {!isOneTime && billingCycle === 'yearly' && savingsPct > 0 && (
                        <p
                          className={`text-[11px] font-semibold mt-1 ${
                            isPopular ? 'text-emerald-300' : 'text-emerald-600'
                          }`}
                        >
                          Saves {savingsPct}% compared to monthly billing
                        </p>
                      )}
                    </div>

                    <ul className="space-y-2.5 text-xs">
                      {(plan.highlights || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check
                            size={15}
                            className={`shrink-0 mt-0.5 ${
                              isPopular ? 'text-emerald-400' : 'text-emerald-600'
                            }`}
                          />
                          <span className={isPopular ? 'text-slate-200' : 'text-gray-700'}>
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className={`mt-8 w-full py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isPopular
                        ? 'bg-blue-600 hover:bg-blue-500 text-white'
                        : isOneTime
                        ? 'bg-amber-500 hover:bg-amber-600 text-amber-950'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {price === 0
                      ? 'Start Free'
                      : isOneTime
                      ? 'Get Lifetime Access'
                      : 'Choose Plan'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      <SubscriptionCheckoutModal
        isOpen={Boolean(selectedPlan)}
        plan={selectedPlan}
        billingCycle={selectedPlan?.billingType === 'one_time' ? 'one_time' : billingCycle}
        onClose={() => setSelectedPlan(null)}
      />
    </section>
  );
};

export default PricingSection;