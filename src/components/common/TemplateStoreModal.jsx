import { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Sparkles,
  Loader2,
  ShoppingBag,
  Layers,
} from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { loadRazorpayScript } from '../../utils/razorpay';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const TemplateStoreModal = ({ isOpen, onClose, activeTemplateSlug, onSelectTemplate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlockingId, setUnlockingId] = useState(null);
  const [filter, setFilter] = useState('all'); // all | unlocked | locked

  const unlockedList = user?.unlockedTemplates || ['classic-blue'];

  useEffect(() => {
    if (!isOpen) return;
    const loadTemplates = async () => {
      setLoading(true);
      try {
        const res = await API.get('/subscriptions/public');
        setTemplates(res.data?.templates || []);
      } catch (error) {
        showToast('Failed to load PDF template store.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadTemplates();
  }, [isOpen]);

  if (!isOpen) return null;

  const finalizeUnlock = async ({ tpl, gatewayOrderId, gatewayPaymentId, razorpaySignature }) => {
    const verifyRes = await API.post('/subscriptions/templates/verify-payment', {
      gatewayOrderId,
      gatewayPaymentId,
      ...(razorpaySignature ? { razorpaySignature } : {}),
    });

    await refreshUser();
    onSelectTemplate(tpl);
    showToast(verifyRes.data.message || `${tpl.name} unlocked!`, 'success');
  };

  const handleUnlockTemplate = async (tpl) => {
    setUnlockingId(tpl._id);
    let rzpOpened = false;

    try {
      const orderRes = await API.post(`/subscriptions/templates/${tpl._id}/create-order`);
      const {
        gatewayOrderId,
        amount,
        amountPaise,
        currency,
        keyId,
        mode,
        templateName,
      } = orderRes.data;

      // Free or Sandbox mode (when Razorpay keys are not set in server .env)
      if (mode === 'free' || mode === 'sandbox') {
        await finalizeUnlock({
          tpl,
          gatewayOrderId,
          gatewayPaymentId:
            mode === 'free' ? `tpl_free_${Date.now()}` : `tpl_pay_${Date.now()}`,
        });
        return;
      }

      // Real Razorpay Checkout (Test or Live based on server .env key)
      if (!keyId) {
        throw new Error('Razorpay Key ID missing from server response.');
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.');
      }

      let paymentCompleted = false;

      const options = {
        key: keyId,
        amount: amountPaise || Math.round(Number(amount || tpl.price) * 100),
        currency: currency || 'INR',
        name: 'Financialy',
        description: `Unlock PDF Theme: ${templateName || tpl.name}`,
        order_id: gatewayOrderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: tpl.accentColor || '#2563eb',
        },
        handler: async (response) => {
          paymentCompleted = true;
          try {
            await finalizeUnlock({
              tpl,
              gatewayOrderId: response.razorpay_order_id || gatewayOrderId,
              gatewayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          } catch (verifyErr) {
            showToast(
              verifyErr.response?.data?.message ||
                'Payment received — verification pending. Please refresh in a moment.',
              'error'
            );
          } finally {
            setUnlockingId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setUnlockingId(null);
            if (!paymentCompleted) {
              showToast('Payment cancelled.', 'info');
            }
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        showToast(
          resp?.error?.description || 'Payment failed. Please try another method.',
          'error'
        );
      });

      rzpOpened = true;
      rzp.open();
    } catch (error) {
      showToast(
        error.response?.data?.message || error.message || 'Failed to unlock template.',
        'error'
      );
    } finally {
      if (!rzpOpened) setUnlockingId(null);
    }
  };

  const filteredTemplates = templates.filter((tpl) => {
    const isUnlocked = tpl.price === 0 || unlockedList.includes(tpl.slug);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-5xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gray-50/80 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[11px] font-bold mb-1">
              <Sparkles size={12} /> PDF Theme Marketplace ({templates.length})
            </div>
            <h3 className="text-lg font-extrabold text-gray-900">
              Choose or Unlock Designer PDF Layouts
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Filter Pills */}
            <div className="flex items-center bg-gray-200/70 p-1 rounded-xl text-xs font-semibold">
              {[
                { id: 'all', label: 'All' },
                { id: 'unlocked', label: 'My Themes' },
                { id: 'locked', label: 'Store' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    filter === tab.id
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Body Wrapper */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-52 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">
              No templates found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTemplates.map((tpl) => {
                const isUnlocked = tpl.price === 0 || unlockedList.includes(tpl.slug);
                const isSelected = activeTemplateSlug === tpl.slug;
                const isBuying = unlockingId === tpl._id;

                return (
                  <div
                    key={tpl._id}
                    className={`rounded-2xl border-2 overflow-hidden flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-blue-600 shadow-md'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <div
                        className="h-28 p-4 flex flex-col justify-between text-white"
                        style={{ backgroundColor: tpl.accentColor || '#2563eb' }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                            {tpl.canvasMode ? (
                              <>
                                <Layers size={10} /> Studio Vector
                              </>
                            ) : (
                              tpl.layoutStyle
                            )}
                          </span>
                          <span className="text-xs font-extrabold bg-black/30 px-2.5 py-0.5 rounded-full">
                            {isUnlocked ? 'Unlocked' : formatINR(tpl.price)}
                          </span>
                        </div>
                        <div>
                          <p className="text-[10px] opacity-80">QUOTATION & INVOICE THEME</p>
                          <p className="text-base font-extrabold truncate">{tpl.name}</p>
                        </div>
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                          {tpl.description || 'Custom branded quotation and invoice layout.'}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                      {isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTemplate(tpl);
                            onClose();
                          }}
                          className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          <CheckCircle2 size={14} />
                          {isSelected ? 'Currently Active Theme' : 'Apply This Theme'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBuying}
                          onClick={() => handleUnlockTemplate(tpl)}
                          className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                        >
                          {isBuying ? (
                            <>
                              <Loader2 size={14} className="animate-spin" /> Processing...
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={14} /> Unlock ({formatINR(tpl.price)})
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateStoreModal;