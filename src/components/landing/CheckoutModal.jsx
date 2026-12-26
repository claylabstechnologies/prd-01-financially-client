import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  Loader2,
  Lock,
  Copy,
  Check,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Mail,
  Building2,
  User,
  ShieldCheck,
} from 'lucide-react';
import API from '../../services/api';
import { loadRazorpayScript } from '../../utils/razorpay';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const getPlanAmount = (plan, cycle) => {
  if (!plan) return 0;
  if (plan.billingType === 'one_time' || cycle === 'one_time') {
    return Number(plan.oneTimePrice || 0);
  }
  return Number(cycle === 'yearly' ? plan.yearlyPrice || 0 : plan.monthlyPrice || 0);
};

const cycleLabel = (cycle) => {
  if (cycle === 'one_time') return 'One-Time (Lifetime)';
  if (cycle === 'yearly') return 'Billed Yearly';
  return 'Billed Monthly';
};

const CheckoutModal = ({
  isOpen = true,
  plan,
  billingCycle = 'monthly',
  onClose,
  onSuccess,
}) => {
  const navigate = useNavigate();

  const [selectedCycle, setSelectedCycle] = useState(
    plan?.billingType === 'one_time' ? 'one_time' : billingCycle
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [companyName, setCompanyName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  const paymentCompletedRef = useRef(false);
  const paymentFailedRef = useRef(false);

  const isBusy = submitting || popupOpen || verifying;

  // Reset modal state whenever opened for a plan
  useEffect(() => {
    if (!isOpen || !plan) return;
    setSelectedCycle(plan.billingType === 'one_time' ? 'one_time' : billingCycle);
    setErrorMsg('');
    setSuccessData(null);
    setCopiedPwd(false);
    setSubmitting(false);
    setPopupOpen(false);
    setVerifying(false);
    paymentCompletedRef.current = false;
    paymentFailedRef.current = false;
  }, [isOpen, plan?._id, billingCycle]);

  // Close on Escape key only when no payment is in progress
  useEffect(() => {
    if (!isOpen || !plan) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, plan, isBusy, onClose]);

  if (!isOpen || !plan) return null;

  const isOneTime = plan.billingType === 'one_time';
  const activeCycle = isOneTime ? 'one_time' : selectedCycle;
  const amount = getPlanAmount(plan, activeCycle);

  const finalizeSubscription = async ({
    gatewayOrderId,
    gatewayPaymentId,
    razorpaySignature,
    mode,
  }) => {
    setVerifying(true);
    setErrorMsg('');
    try {
      const verifyRes = await API.post('/subscriptions/verify-payment', {
        gatewayOrderId,
        gatewayPaymentId,
        ...(razorpaySignature ? { razorpaySignature } : {}),
      });

      const result = { ...verifyRes.data, mode };
      setSuccessData(result);
      if (onSuccess) onSuccess(result);
    } catch (err) {
      const baseMsg =
        err.response?.data?.message ||
        'Payment received, but activation verification failed on the server.';
      setErrorMsg(
        gatewayPaymentId
          ? `${baseMsg} Save Payment ID: ${gatewayPaymentId} — webhook will retry or contact support.`
          : baseMsg
      );
    } finally {
      setVerifying(false);
      setSubmitting(false);
      setPopupOpen(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg('Please enter your full name and work email.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    paymentCompletedRef.current = false;
    paymentFailedRef.current = false;
    let openedRazorpay = false;

    try {
      const orderRes = await API.post('/subscriptions/create-order', {
        planId: plan._id,
        billingCycle: activeCycle,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        companyName: companyName.trim(),
      });

      const {
        gatewayOrderId,
        amount: serverAmount,
        amountPaise,
        currency,
        keyId,
        mode,
        planName,
      } = orderRes.data;

      // Free (₹0) or Sandbox mode (when Razorpay keys are absent in server .env)
      if (mode === 'free' || mode === 'sandbox') {
        await finalizeSubscription({
          gatewayOrderId,
          gatewayPaymentId:
            mode === 'free' ? `pay_free_${Date.now()}` : `pay_sandbox_${Date.now()}`,
          mode,
        });
        return;
      }

      // Real Razorpay Checkout (Test or Live depending on server .env keys)
      if (!keyId) {
        throw new Error('Razorpay Key ID is missing from server response.');
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error(
          'Unable to load Razorpay Checkout SDK. Check your internet connection or ad-blocker.'
        );
      }

      const options = {
        key: keyId,
        amount: amountPaise || Math.round(Number(serverAmount || amount) * 100),
        currency: currency || 'INR',
        name: 'Financialy',
        description: `${planName || plan.name} — ${cycleLabel(activeCycle)}`,
        order_id: gatewayOrderId,
        prefill: {
          name: customerName.trim(),
          email: customerEmail.trim().toLowerCase(),
        },
        notes: {
          companyName: companyName.trim(),
          billingCycle: activeCycle,
        },
        theme: {
          color: '#2563eb',
        },
        handler: async (response) => {
          paymentCompletedRef.current = true;
          setPopupOpen(false);
          await finalizeSubscription({
            gatewayOrderId: response.razorpay_order_id || gatewayOrderId,
            gatewayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            mode: 'razorpay',
          });
        },
        modal: {
          ondismiss: () => {
            setPopupOpen(false);
            if (paymentCompletedRef.current) return;
            setSubmitting(false);
            if (!paymentFailedRef.current) {
              setErrorMsg('Checkout closed before payment completed. You can retry anytime.');
            }
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        paymentFailedRef.current = true;
        setErrorMsg(
          resp?.error?.description ||
            'Payment failed. Please retry or choose another payment method.'
        );
      });

      openedRazorpay = true;
      setPopupOpen(true);
      rzp.open();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Could not initiate checkout. Please try again.'
      );
    } finally {
      if (!openedRazorpay) setSubmitting(false);
    }
  };

  const handleCopySandboxPwd = async () => {
    if (!successData?.sandboxTempPassword) return;
    try {
      await navigator.clipboard.writeText(successData.sandboxTempPassword);
      setCopiedPwd(true);
      setTimeout(() => setCopiedPwd(false), 1800);
    } catch {
      setErrorMsg('Could not copy automatically. Please copy the password manually.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={() => !isBusy && onClose()}
    >
      <div
        className="bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-3 bg-slate-50/80 rounded-t-3xl">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold mb-1.5">
              <Sparkles size={12} />
              {successData ? 'Workspace Ready' : 'Secure Subscription Checkout'}
            </div>
            <h3 className="text-xl font-extrabold text-gray-900">{plan.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{cycleLabel(activeCycle)}</p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 disabled:opacity-40"
            aria-label="Close checkout modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {/* SUCCESS STATE */}
          {successData ? (
            <div className="space-y-5 text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={30} />
              </div>

              <div className="space-y-1">
                <h4 className="text-lg font-extrabold text-gray-900">
                  {successData.isNewAccount
                    ? 'Your Workspace Is Provisioned!'
                    : 'Plan Upgraded Successfully!'}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  <strong>{successData.planName || plan.name}</strong> is now active for{' '}
                  <strong>{successData.email}</strong>.
                  {successData.emailSent
                    ? ' Login details have been emailed to your inbox.'
                    : successData.isNewAccount
                    ? ' Email delivery could not complete right now — use the credentials below or request an OTP reset on login.'
                    : ' Sign in with your existing password to start using your upgraded features.'}
                </p>
              </div>

              {/* Sandbox-only temporary password card */}
              {successData.sandboxTempPassword && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left space-y-2 text-xs">
                  <p className="font-bold text-amber-800 uppercase text-[10px]">
                    Sandbox Test Credentials (SMTP Optional)
                  </p>
                  <p className="text-gray-700">
                    <strong>Email:</strong> {successData.email}
                  </p>
                  <div className="flex items-center justify-between gap-2 bg-white border border-amber-200 rounded-xl px-3 py-2">
                    <code className="font-bold text-gray-900 tracking-wide">
                      {successData.sandboxTempPassword}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopySandboxPwd}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800"
                    >
                      {copiedPwd ? <Check size={12} /> : <Copy size={12} />}
                      {copiedPwd ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/login');
                  }}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center gap-1.5"
                >
                  Go to Login <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : verifying ? (
            <div className="py-10 text-center space-y-3">
              <Loader2 size={28} className="animate-spin text-blue-600 mx-auto" />
              <p className="text-sm font-bold text-gray-900">
                Verifying payment & setting up workspace...
              </p>
              <p className="text-xs text-gray-500">
                Please keep this window open for a few seconds.
              </p>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-4">
              {/* Billing Cycle Switcher (for recurring plans) */}
              {!isOneTime && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-gray-100">
                  {[
                    { id: 'monthly', label: 'Monthly', price: plan.monthlyPrice },
                    { id: 'yearly', label: 'Yearly', price: plan.yearlyPrice },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setSelectedCycle(opt.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                        activeCycle === opt.id
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {opt.label} • {Number(opt.price || 0) === 0 ? 'Free' : formatINR(opt.price)}
                    </button>
                  ))}
                </div>
              )}

              {/* Order Total Strip */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Total Payable Today</p>
                  <p className="text-[11px] text-gray-400">
                    {isOneTime
                      ? 'One-time license, no recurring renewals'
                      : activeCycle === 'yearly'
                      ? 'Valid for 365 days'
                      : 'Valid for 30 days'}
                  </p>
                </div>
                <p className="text-2xl font-extrabold text-gray-900">
                  {amount === 0 ? 'Free' : formatINR(amount)}
                </p>
              </div>

              {/* Customer Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      disabled={isBusy}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Karthik Sundaram"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Work Email * (Used as your Login ID)
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      disabled={isBusy}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@agency.com"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Company / Agency Name (Optional)
                  </label>
                  <div className="relative">
                    <Building2
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      autoComplete="organization"
                      disabled={isBusy}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. PixelCraft Studio"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {submitting || popupOpen ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {popupOpen ? 'Complete Payment in Popup...' : 'Creating Order...'}
                  </>
                ) : amount === 0 ? (
                  <>
                    Activate Free Workspace <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    <Lock size={15} /> Pay {formatINR(amount)} Securely
                  </>
                )}
              </button>

              <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1.5 text-center">
                <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                {amount === 0
                  ? 'No payment card required. Instant workspace setup.'
                  : 'Payments secured by Razorpay • Signature verified server-side'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;