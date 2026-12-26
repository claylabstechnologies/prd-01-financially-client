import { useState, useEffect } from 'react';
import {
  CreditCard,
  Palette,
  ShoppingBag,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  IndianRupee,
  Lock,
  Unlock,
} from 'lucide-react';
import Card from '../common/Card';
import API from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PdfTemplateBuilderModal from './PdfTemplateBuilderModal';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const EMPTY_PLAN = {
  name: '',
  slug: '',
  tagline: '',
  billingType: 'recurring',
  monthlyPrice: 499,
  yearlyPrice: 4999,
  oneTimePrice: 0,
  badge: '',
  sortOrder: 1,
  isActive: true,
  features: {
    maxClients: 10,
    maxQuotesPerMonth: 20,
    enablePythonQuoteEngine: false,
    enableEmailReminders: false,
    enableCustomBranding: true,
    enableUpiQr: true,
  },
  highlightsText: '',
};

const AdminMonetizationManager = () => {
  const { showToast, confirmDelete } = useToast();
  const [subTab, setSubTab] = useState('plans'); // plans | templates | orders
  const [plans, setPlans] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Plan Modal State
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN);
  const [savingPlan, setSavingPlan] = useState(false);

  // Figma-Style PDF Studio Modal State
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);

  const fetchAllData = async () => {
    try {
      const [plansRes, templatesRes, ordersRes] = await Promise.all([
        API.get('/subscriptions/admin/plans'),
        API.get('/subscriptions/admin/templates'),
        API.get('/subscriptions/admin/orders'),
      ]);
      setPlans(plansRes.data || []);
      setTemplates(templatesRes.data || []);
      setOrders(ordersRes.data || []);
    } catch (error) {
      console.error('Monetization load error:', error);
      showToast(error.response?.data?.message || 'Failed to load plans & store data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // --- PLAN HANDLERS ---
  const openCreatePlan = () => {
    setEditingPlanId(null);
    setPlanForm({ ...EMPTY_PLAN, sortOrder: plans.length + 1 });
    setPlanModalOpen(true);
  };

  const openEditPlan = (plan) => {
    setEditingPlanId(plan._id);
    setPlanForm({
      name: plan.name || '',
      slug: plan.slug || '',
      tagline: plan.tagline || '',
      billingType: plan.billingType || 'recurring',
      monthlyPrice: plan.monthlyPrice ?? 0,
      yearlyPrice: plan.yearlyPrice ?? 0,
      oneTimePrice: plan.oneTimePrice ?? 0,
      badge: plan.badge || '',
      sortOrder: plan.sortOrder ?? 1,
      isActive: plan.isActive ?? true,
      features: {
        maxClients: plan.features?.maxClients ?? 10,
        maxQuotesPerMonth: plan.features?.maxQuotesPerMonth ?? 20,
        enablePythonQuoteEngine: Boolean(plan.features?.enablePythonQuoteEngine),
        enableEmailReminders: Boolean(plan.features?.enableEmailReminders),
        enableCustomBranding: plan.features?.enableCustomBranding ?? true,
        enableUpiQr: plan.features?.enableUpiQr ?? true,
      },
      highlightsText: (plan.highlights || []).join('\n'),
    });
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setSavingPlan(true);
    try {
      const autoSlug =
        planForm.slug.trim() ||
        planForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload = {
        name: planForm.name.trim(),
        slug: autoSlug,
        tagline: planForm.tagline.trim(),
        billingType: planForm.billingType,
        monthlyPrice: Number(planForm.monthlyPrice) || 0,
        yearlyPrice: Number(planForm.yearlyPrice) || 0,
        oneTimePrice: Number(planForm.oneTimePrice) || 0,
        badge: planForm.badge.trim(),
        sortOrder: Number(planForm.sortOrder) || 1,
        isActive: planForm.isActive,
        features: {
          maxClients: Number(planForm.features.maxClients),
          maxQuotesPerMonth: Number(planForm.features.maxQuotesPerMonth),
          enablePythonQuoteEngine: planForm.features.enablePythonQuoteEngine,
          enableEmailReminders: planForm.features.enableEmailReminders,
          enableCustomBranding: planForm.features.enableCustomBranding,
          enableUpiQr: planForm.features.enableUpiQr,
        },
        highlights: planForm.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (editingPlanId) {
        const res = await API.put(`/subscriptions/admin/plans/${editingPlanId}`, payload);
        setPlans((prev) => prev.map((p) => (p._id === editingPlanId ? res.data : p)));
        showToast(`Plan "${res.data.name}" updated!`, 'success');
      } else {
        const res = await API.post('/subscriptions/admin/plans', payload);
        setPlans((prev) => [...prev, res.data]);
        showToast(`Plan "${res.data.name}" created!`, 'success');
      }
      setPlanModalOpen(false);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to save plan.', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeletePlan = async (plan) => {
    const ok = await confirmDelete(`Delete "${plan.name}" subscription plan?`, 'Delete Plan');
    if (!ok) return;
    try {
      await API.delete(`/subscriptions/admin/plans/${plan._id}`);
      setPlans((prev) => prev.filter((p) => p._id !== plan._id));
      showToast('Plan deleted.', 'success');
    } catch (error) {
      showToast('Failed to delete plan.', 'error');
    }
  };

  // --- TEMPLATE STUDIO HANDLERS ---
  const openCreateTemplate = () => {
    setEditingTemplate(null);
    setTemplateModalOpen(true);
  };

  const openEditTemplate = (tpl) => {
    setEditingTemplate(tpl);
    setTemplateModalOpen(true);
  };

  const handleDeleteTemplate = async (tpl) => {
    const ok = await confirmDelete(`Remove "${tpl.name}" from Template Store?`, 'Delete Template');
    if (!ok) return;
    try {
      await API.delete(`/subscriptions/admin/templates/${tpl._id}`);
      setTemplates((prev) => prev.filter((t) => t._id !== tpl._id));
      showToast('Template removed.', 'success');
    } catch (error) {
      showToast('Failed to delete template.', 'error');
    }
  };

  const totalOrderRevenue = orders
    .filter((o) => o.status === 'paid')
    .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);

  if (loading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-12 bg-gray-200 rounded-xl w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Bar & Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'plans', label: `Subscription Plans (${plans.length})`, icon: CreditCard },
            { id: 'templates', label: `PDF Template Store (${templates.length})`, icon: Palette },
            { id: 'orders', label: `Orders & Sales (${orders.length})`, icon: ShoppingBag },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                subTab === id
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {subTab === 'plans' && (
          <button
            type="button"
            onClick={openCreatePlan}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 rounded-xl hover:bg-purple-700 shadow-sm"
          >
            <Plus size={15} /> New Subscription Plan
          </button>
        )}

        {subTab === 'templates' && (
          <button
            type="button"
            onClick={openCreateTemplate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm"
          >
            <Plus size={15} /> Open Template Studio
          </button>
        )}
      </div>

      {/* TAB 1: SUBSCRIPTION PLANS & FEATURE MATRIX */}
      {subTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan._id}
              className={`flex flex-col justify-between border-2 transition-all ${
                plan.badge ? 'border-purple-300 shadow-md' : 'border-gray-200'
              } ${!plan.isActive ? 'opacity-60' : ''}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{plan.tagline}</p>
                  </div>
                  {plan.badge && (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-purple-100 text-purple-700 shrink-0">
                      {plan.badge}
                    </span>
                  )}
                </div>

                {/* Price Block */}
                <div className="my-4 p-3.5 rounded-xl bg-gray-50 border border-gray-100">
                  {plan.billingType === 'one_time' ? (
                    <div>
                      <span className="text-2xl font-extrabold text-gray-900">
                        {formatINR(plan.oneTimePrice)}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 ml-2">
                        One-Time Lifetime
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-extrabold text-gray-900">
                          {formatINR(plan.monthlyPrice)}
                        </span>
                        <span className="text-xs text-gray-500"> / mo</span>
                      </div>
                      <span className="text-xs font-semibold text-blue-600">
                        {formatINR(plan.yearlyPrice)} / yr
                      </span>
                    </div>
                  )}
                </div>

                {/* Feature Matrix Pills */}
                <div className="space-y-2 text-xs mb-4">
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Max Clients</span>
                    <span className="font-bold text-gray-800">
                      {plan.features?.maxClients === -1 ? 'Unlimited' : plan.features?.maxClients}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Quotes / Month</span>
                    <span className="font-bold text-gray-800">
                      {plan.features?.maxQuotesPerMonth === -1
                        ? 'Unlimited'
                        : plan.features?.maxQuotesPerMonth}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Python 3-Tier Quote Engine</span>
                    <span
                      className={`font-semibold ${
                        plan.features?.enablePythonQuoteEngine ? 'text-emerald-600' : 'text-gray-400'
                      }`}
                    >
                      {plan.features?.enablePythonQuoteEngine ? 'Enabled' : 'Locked'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Auto Email Reminders</span>
                    <span
                      className={`font-semibold ${
                        plan.features?.enableEmailReminders ? 'text-emerald-600' : 'text-gray-400'
                      }`}
                    >
                      {plan.features?.enableEmailReminders ? 'Enabled' : 'Locked'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Scannable UPI QR</span>
                    <span
                      className={`font-semibold ${
                        plan.features?.enableUpiQr ? 'text-emerald-600' : 'text-gray-400'
                      }`}
                    >
                      {plan.features?.enableUpiQr ? 'Enabled' : 'Locked'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    plan.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {plan.isActive ? 'Live on Website' : 'Hidden'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditPlan(plan)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg"
                  >
                    <Pencil size={13} /> Edit Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePlan(plan)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    title="Delete Plan"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* TAB 2: PDF TEMPLATE STORE (MICRO-TRANSACTIONS) */}
      {subTab === 'templates' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {templates.map((tpl) => (
            <Card key={tpl._id} className="flex flex-col justify-between p-0 overflow-hidden">
              <div>
                {/* Visual Mini-Mockup Header */}
                <div
                  className="h-28 p-4 flex flex-col justify-between text-white relative"
                  style={{ backgroundColor: tpl.accentColor || '#2563eb' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-bold bg-white/20 px-2 py-0.5 rounded">
                      {tpl.designConfig?.headerVariant || tpl.layoutStyle}
                    </span>
                    <span className="text-xs font-extrabold bg-black/25 px-2.5 py-0.5 rounded-full">
                      {tpl.price === 0 ? 'FREE' : formatINR(tpl.price)}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">QUOTATION / INVOICE</p>
                    <p className="text-sm font-bold truncate">{tpl.name}</p>
                  </div>
                </div>

                <div className="p-4">
                  <p className="text-xs text-gray-600 line-clamp-2">{tpl.description}</p>
                  <p className="text-[11px] text-gray-400 mt-2">
                    Font: <span className="capitalize text-gray-600">{tpl.designConfig?.fontFamily || 'helvetica'}</span> •{' '}
                    Table: <span className="capitalize text-gray-600">{tpl.designConfig?.tableTheme || 'striped'}</span>
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600">
                  {tpl.price === 0 ? (
                    <>
                      <Unlock size={12} className="text-emerald-600" /> Default
                    </>
                  ) : (
                    <>
                      <Lock size={12} className="text-amber-600" /> Paid Add-on
                    </>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditTemplate(tpl)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-100 rounded-lg"
                    title="Open in Studio"
                  >
                    <Pencil size={12} /> Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTemplate(tpl)}
                    className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"
                    title="Delete Template"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* TAB 3: ORDERS & SALES LEDGER */}
      {subTab === 'orders' && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-gray-800">
              Subscription & Micro-Transaction Orders
            </h3>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <IndianRupee size={13} /> Collected: {formatINR(totalOrderRevenue)}
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-400">
              No purchases recorded yet. Orders from your public pricing page & template store will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Item / Plan</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {new Date(ord.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-gray-800">{ord.customerName}</p>
                        <p className="text-xs text-gray-400">{ord.customerEmail}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            ord.orderType === 'subscription'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {ord.orderType === 'subscription' ? 'Subscription' : 'Template Add-on'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-gray-700">
                        {ord.orderType === 'subscription'
                          ? `${ord.planName} (${ord.billingCycle})`
                          : ord.templateName}
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-900">{formatINR(ord.amount)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            ord.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <CheckCircle2 size={12} /> {ord.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* CREATE / EDIT PLAN MODAL */}
      {planModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setPlanModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Sparkles size={18} className="text-purple-600" />
                {editingPlanId ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
              </h3>
              <button type="button" onClick={() => setPlanModalOpen(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    placeholder="e.g. Pro Agency"
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Highlight Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={planForm.badge}
                    onChange={(e) => setPlanForm({ ...planForm, badge: e.target.value })}
                    placeholder="e.g. Most Popular"
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={planForm.tagline}
                  onChange={(e) => setPlanForm({ ...planForm, tagline: e.target.value })}
                  placeholder="Short one-line description for pricing card"
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              {/* Billing Type & Pricing */}
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">Billing Model</label>
                  <select
                    value={planForm.billingType}
                    onChange={(e) => setPlanForm({ ...planForm, billingType: e.target.value })}
                    className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg bg-white"
                  >
                    <option value="recurring">Recurring (Monthly + Yearly)</option>
                    <option value="one_time">One-Time Lifetime Purchase</option>
                  </select>
                </div>

                {planForm.billingType === 'recurring' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Monthly Price (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={planForm.monthlyPrice}
                        onChange={(e) => setPlanForm({ ...planForm, monthlyPrice: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Yearly Price (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={planForm.yearlyPrice}
                        onChange={(e) => setPlanForm({ ...planForm, yearlyPrice: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      One-Time Lifetime Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={planForm.oneTimePrice}
                      onChange={(e) => setPlanForm({ ...planForm, oneTimePrice: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Feature Matrix Controls */}
              <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 space-y-3">
                <p className="text-xs font-bold text-purple-900">
                  Plan Feature Limits & Toggles (-1 = Unlimited)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Max Clients</label>
                    <input
                      type="number"
                      min="-1"
                      value={planForm.features.maxClients}
                      onChange={(e) =>
                        setPlanForm({
                          ...planForm,
                          features: { ...planForm.features, maxClients: e.target.value },
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Max Quotes / Month
                    </label>
                    <input
                      type="number"
                      min="-1"
                      value={planForm.features.maxQuotesPerMonth}
                      onChange={(e) =>
                        setPlanForm({
                          ...planForm,
                          features: { ...planForm.features, maxQuotesPerMonth: e.target.value },
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  {[
                    { key: 'enablePythonQuoteEngine', label: 'Python Smart Quote Engine' },
                    { key: 'enableEmailReminders', label: 'Automated Email Reminders' },
                    { key: 'enableCustomBranding', label: 'Custom Logo & GSTIN' },
                    { key: 'enableUpiQr', label: 'Scannable UPI QR Codes' },
                  ].map((feat) => (
                    <label
                      key={feat.key}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={planForm.features[feat.key]}
                        onChange={(e) =>
                          setPlanForm({
                            ...planForm,
                            features: { ...planForm.features, [feat.key]: e.target.checked },
                          })
                        }
                        className="rounded text-purple-600"
                      />
                      <span className="font-medium text-gray-700">{feat.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Pricing Card Bullet Highlights (One per line)
                </label>
                <textarea
                  rows="3"
                  value={planForm.highlightsText}
                  onChange={(e) => setPlanForm({ ...planForm, highlightsText: e.target.value })}
                  placeholder={'Unlimited Clients & Projects\nPython 3-Tier Quotation Engine\nAutomated Payment Reminders'}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planForm.isActive}
                    onChange={(e) => setPlanForm({ ...planForm, isActive: e.target.checked })}
                  />
                  Show this plan on public pricing page
                </label>
                <button
                  type="submit"
                  disabled={savingPlan}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-xl shadow-sm"
                >
                  {savingPlan ? 'Saving...' : 'Save Subscription Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FIGMA-STYLE MINI PDF TEMPLATE STUDIO */}
      <PdfTemplateBuilderModal
        isOpen={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        initialTemplate={editingTemplate}
        onSaved={(savedTpl, isEdit) => {
          if (isEdit) {
            setTemplates((prev) => prev.map((t) => (t._id === savedTpl._id ? savedTpl : t)));
          } else {
            setTemplates((prev) => [...prev, savedTpl]);
          }
        }}
      />
    </div>
  );
};

export default AdminMonetizationManager;