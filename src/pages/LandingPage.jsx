import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Receipt,
  QrCode,
  ShieldCheck,
  BellRing,
  Palette,
  ChevronDown,
  Zap,
  Lock,
  Layers,
  Globe,
  Award,
  Check,
} from 'lucide-react';
import API from '../services/api';
import { LEGAL_INFO } from '../config/legalConfig';
import CheckoutModal from '../components/landing/CheckoutModal';
import ParticleGridCanvas from '../components/landing/ParticleGridCanvas';
import Hero3DStage from '../components/landing/Hero3DStage';
import TiltCard3D from '../components/landing/TiltCard3D';
import RoiCalculator from '../components/landing/RoiCalculator';
import ContactSection from '../components/landing/ContactSection';
import ScrollProgressBar from '../components/landing/ScrollProgressBar';
import ScrollReveal from '../components/landing/ScrollReveal';
import StickyScrollCards from '../components/landing/StickyScrollCards';
import ScrollUnfoldShowcase from '../components/landing/ScrollUnfoldShowcase';
import VelocityScrollShowcase from '../components/landing/VelocityScrollShowcase';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const MARQUEE_ITEMS = [
  'Python 3-Tier Quotation Engine',
  'Auto-Synced GST Invoices',
  'NPCI Scannable UPI QR Codes',
  'Mandatory Payment Proof Audit',
  'Multi-Tenant Data Isolation',
  'Vector PDF Exports',
  'Automated Email Follow-Ups',
  '6-Digit OTP Credential Security',
];

const WORKFLOW_STEPS = [
  {
    id: 'quote',
    step: '01',
    title: 'Scope & Generate 3-Tier Proposals',
    subtitle: 'Python Estimation Engine + Custom Rate Card',
    desc: 'Enter your client’s raw project brief. Financialy’s Python engine maps your agency rate card and tech stack preferences into Basic, Standard, and Enterprise packages with timeline & GST calculated automatically.',
    metrics: ['1.2 sec generation speed', '30% higher average deal value', '1-click PDF email dispatch'],
    accent: 'from-purple-600 to-indigo-600',
  },
  {
    id: 'invoice',
    step: '02',
    title: 'Auto-Sync Itemized GST Invoices',
    subtitle: 'Zero Double-Entry Accounting',
    desc: 'The moment you save a quotation, a linked GST invoice is created automatically. Edit scope or pricing anytime—the invoice balance, tax breakdown, and payment status stay 100% synchronized.',
    metrics: ['Automatic GSTIN & tax split', 'Real-time partial payment tracking', 'Designer PDF themes'],
    accent: 'from-blue-600 to-cyan-600',
  },
  {
    id: 'collect',
    step: '03',
    title: 'Collect via UPI QR & Proof Audit',
    subtitle: 'Zero-Leakage Payment Verification',
    desc: 'Every invoice embeds a pre-filled scannable UPI QR code. When recording partial or full settlements, team members must upload the transaction screenshot—eliminating fake or mistaken entries.',
    metrics: ['Pre-filled NPCI UPI QR', 'Mandatory screenshot audit trail', 'Automated overdue reminders'],
    accent: 'from-emerald-600 to-teal-600',
  },
];

const FEATURES = [
  {
    icon: Cpu,
    title: 'Python 3-Tier Smart Quotation Engine',
    desc: 'Feed client requirements and your custom rate card—get Basic, Standard, and Enterprise proposals generated in seconds.',
    color: 'bg-purple-500/10 text-purple-600 border-purple-200',
  },
  {
    icon: Receipt,
    title: 'Auto-Synced GST Invoices',
    desc: 'Every saved quotation automatically generates an itemized GST invoice that stays synced whenever scope changes.',
    color: 'bg-blue-500/10 text-blue-600 border-blue-200',
  },
  {
    icon: QrCode,
    title: 'Scannable NPCI UPI QR Codes',
    desc: 'Pre-filled dynamic UPI QR codes embedded directly inside invoice previews and downloadable vector PDFs.',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
  },
  {
    icon: ShieldCheck,
    title: 'Mandatory Payment Proof Audit',
    desc: 'Prevent accounting errors with mandatory UPI/bank receipt screenshot uploads for every partial or full payment.',
    color: 'bg-amber-500/10 text-amber-600 border-amber-200',
  },
  {
    icon: BellRing,
    title: 'Automated Payment Follow-Ups',
    desc: 'Trigger personalized email reminders with attached PDF invoices and pending dues in a single click.',
    color: 'bg-rose-500/10 text-rose-600 border-rose-200',
  },
  {
    icon: Palette,
    title: 'Custom Branding & PDF Marketplace',
    desc: 'Upload your agency logo, GSTIN, rate card, and unlock bespoke quotation & invoice PDF layouts on demand.',
    color: 'bg-indigo-500/10 text-indigo-600 border-indigo-200',
  },
];

const FAQS = [
  {
    q: 'How do I receive my login credentials after purchasing a plan?',
    a: 'Immediately after payment confirmation, our system provisions your isolated agency workspace and emails your User ID and a secure Temporary Password. On first login, you can set your permanent password or reset your email anytime via 6-digit OTP verification.',
  },
  {
    q: 'What is the difference between Monthly/Yearly plans and the Founding Lifetime Deal?',
    a: 'Recurring plans bill monthly or annually (with 2 months free on yearly billing). The Founding Lifetime Deal is a single one-time payment that unlocks all Pro Agency features forever with zero recurring subscription fees.',
  },
  {
    q: 'How do Template Store micro-transactions work?',
    a: 'Every plan includes our Classic Royal Blue PDF layout for free. Inside your workspace, you can browse designer PDF layouts and unlock any premium theme permanently for a small one-time fee (₹149–₹249).',
  },
  {
    q: 'Is my agency and client data completely private?',
    a: 'Yes. Financialy uses strict multi-tenant data isolation—your clients, rate cards, quotations, invoices, and payment proofs are accessible only to your workspace.',
  },
];

const LandingPage = () => {
  const { hash } = useLocation();
  const [plans, setPlans] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeWorkflow, setActiveWorkflow] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await API.get('/subscriptions/public');
        setPlans(res.data?.plans || []);
        setTemplates(res.data?.templates || []);
      } catch (error) {
        console.error('Catalog load error:', error);
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchCatalog();
  }, []);

  // Smooth-scroll to hash targets (e.g. /#contact from legal policy pages)
  useEffect(() => {
    if (!hash) return;
    const targetId = hash.slice(1);
    if (!targetId) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(timer);
  }, [hash]);

  const currentStep = WORKFLOW_STEPS[activeWorkflow];

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-blue-600 selection:text-white overflow-x-clip">
      {/* FLOATING ENTERPRISE GLASS NAVBAR */}
      <ScrollProgressBar />
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
              F
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight">Financialy</span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-white/10 text-blue-300 border border-white/10">
                Enterprise OS
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <a href="#workflow" className="hover:text-white transition-colors">
              Workflow
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Capabilities
            </a>
            <a href="#roi" className="hover:text-white transition-colors">
              ROI Calculator
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#templates" className="hover:text-white transition-colors">
              Templates
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-bold text-slate-200 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <a
              href="#pricing"
              className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-blue-600/25 transition-all"
            >
              Get Started
            </a>
          </div>
        </div>
      </header>

      {/* 3D INTERACTIVE HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white pt-16 pb-24 lg:py-24 px-6">
        <ParticleGridCanvas />

        {/* Deep Ambient Lighting */}
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[450px] h-[450px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-blue-200 text-xs font-semibold">
              <Sparkles size={14} className="text-amber-300" /> Next-Gen Agency Revenue & Billing OS
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Close bigger deals.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-300">
                Automate every rupee.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Replace disconnected spreadsheets with a Python-powered 3-tier quotation engine,
              auto-synced GST invoices, scannable UPI QR codes, and proof-verified payment tracking.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#pricing"
                className="px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-xl shadow-blue-600/30 transition-all inline-flex items-center gap-2 text-sm"
              >
                Explore Plans & Lifetime Deal <ArrowRight size={16} />
              </a>
              <Link
                to="/login"
                className="px-6 py-3.5 bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md text-white font-semibold rounded-xl transition-all text-sm"
              >
                Workspace Sign In
              </Link>
            </div>

            {/* Enterprise Trust Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white">1.2s</p>
                <p className="text-[11px] text-slate-400">3-Tier Quote Generation</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-emerald-400">100%</p>
                <p className="text-[11px] text-slate-400">Auto-Synced GST Invoices</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-blue-400">256-bit</p>
                <p className="text-[11px] text-slate-400">Multi-Tenant Isolation</p>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Stage */}
          <div className="lg:col-span-6">
            <Hero3DStage />
          </div>
        </div>
      </section>

      {/* INFINITE CAPABILITY MARQUEE TICKER */}
      {/* FANCY STICKY STACKING SCROLL CARDS */}
      <ScrollUnfoldShowcase />
      <StickyScrollCards />
      <VelocityScrollShowcase />
      <div className="bg-slate-900 border-y border-white/10 py-3.5 overflow-hidden text-slate-300">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* INTERACTIVE 3-STEP WORKFLOW SHOWCASE */}
      <section id="workflow" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
            End-to-End Automation
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
            From raw client brief to settled UPI payment in 3 steps
          </h2>
        </div>

        {/* Step Selector Pills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {WORKFLOW_STEPS.map((step, idx) => {
            const active = activeWorkflow === idx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveWorkflow(idx)}
                className={`p-5 rounded-2xl text-left border-2 transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-50/50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                      active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    STEP {step.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900">{step.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{step.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Active Step Spotlight Panel */}
        <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-10 border border-slate-800 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${currentStep.accent}`}
            >
              Step {currentStep.step} • {currentStep.subtitle}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold">{currentStep.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{currentStep.desc}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              {currentStep.metrics.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-emerald-300"
                >
                  <CheckCircle2 size={14} /> {m}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>AUTOMATION PIPELINE</span>
                <span className="text-emerald-400 font-bold">ACTIVE</span>
              </div>
              <div className="space-y-2.5">
                {WORKFLOW_STEPS.map((s, i) => (
                  <div
                    key={s.id}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                      i === activeWorkflow
                        ? 'bg-blue-600/20 border-blue-400/50 text-white font-bold'
                        : 'bg-white/5 border-white/5 text-slate-400'
                    }`}
                  >
                    <span>
                      {s.step}. {s.title}
                    </span>
                    {i <= activeWorkflow && <Check size={14} className="text-emerald-400" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D TILT CAPABILITIES BENTO GRID */}
      <section id="features" className="py-24 px-6 bg-slate-50 border-y border-gray-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
              Enterprise Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
              Engineered for high-velocity agencies & consultants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <TiltCard3D
                key={title}
                className="p-7 rounded-3xl border border-gray-200/90 bg-white shadow-sm hover:shadow-xl"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border ${color} flex items-center justify-center mb-5`}
                >
                  <Icon size={23} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed mt-2.5">{desc}</p>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE ROI CALCULATOR */}
      <section id="roi" className="py-24 px-6 max-w-7xl mx-auto">
        <ScrollReveal variant="zoom-in">
          <RoiCalculator />
        </ScrollReveal>
      </section>

      {/* LIVE SUBSCRIPTION RATE CARD */}
      <section id="pricing" className="py-24 px-6 bg-slate-50 border-y border-gray-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-purple-600">
              Flexible Plans & Lifetime Deal
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
              Invest once or scale monthly
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Temporary User ID & Password emailed immediately after checkout. Reset credentials anytime via OTP.
            </p>

            {/* Billing Cycle Switch */}
            <div className="inline-flex items-center p-1.5 mt-6 bg-white border border-gray-200 rounded-2xl shadow-sm">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Yearly
                <span className="px-2 py-0.5 text-[10px] rounded-full bg-emerald-100 text-emerald-700 font-extrabold">
                  2 Months Free
                </span>
              </button>
            </div>
          </div>

          {loadingCatalog ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-white rounded-3xl animate-pulse border border-gray-200" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {plans.map((plan) => {
                const isPopular = Boolean(plan.badge);
                const displayPrice =
                  plan.billingType === 'one_time'
                    ? plan.oneTimePrice
                    : billingCycle === 'yearly'
                    ? plan.yearlyPrice
                    : plan.monthlyPrice;

                return (
                  <TiltCard3D
                    key={plan._id}
                    maxTilt={5}
                    className={`rounded-3xl p-8 flex flex-col justify-between transition-all ${
                      isPopular
                        ? 'bg-slate-950 text-white border-2 border-blue-500 shadow-2xl shadow-blue-600/15 relative'
                        : 'bg-white text-gray-900 border border-gray-200 shadow-sm'
                    }`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-lg">
                        {plan.badge}
                      </span>
                    )}

                    <div>
                      <h3 className="text-xl font-extrabold">{plan.name}</h3>
                      <p
                        className={`text-xs mt-1 min-h-[32px] ${
                          isPopular ? 'text-slate-300' : 'text-gray-500'
                        }`}
                      >
                        {plan.tagline}
                      </p>

                      <div
                        className={`my-6 pb-6 border-b ${
                          isPopular ? 'border-white/10' : 'border-gray-100'
                        }`}
                      >
                        <span className="text-4xl font-extrabold">{formatINR(displayPrice)}</span>
                        <span
                          className={`text-xs font-semibold ml-1.5 ${
                            isPopular ? 'text-slate-400' : 'text-gray-500'
                          }`}
                        >
                          {plan.billingType === 'one_time'
                            ? '/ lifetime'
                            : billingCycle === 'yearly'
                            ? '/ year'
                            : '/ month'}
                        </span>
                      </div>

                      <ul className="space-y-3.5 text-xs mb-8">
                        {(plan.highlights || []).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <CheckCircle2
                              size={16}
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
                      className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                        isPopular
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      <Zap size={15} />
                      {plan.billingType === 'one_time' ? 'Claim Lifetime Deal' : 'Start Now'}
                    </button>
                  </TiltCard3D>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3D PDF TEMPLATE STORE GALLERY */}
      {templates.length > 0 && (
        <section id="templates" className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
              In-App Template Marketplace
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-2">
              Designer Quotation & Invoice PDF Themes
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Unlock high-converting vector PDF layouts inside your workspace anytime with a single micro-transaction.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <TiltCard3D
                key={tpl._id}
                maxTilt={10}
                className="rounded-3xl border border-gray-200 overflow-hidden bg-white shadow-sm hover:shadow-xl"
              >
                <div
                  className="h-36 p-5 flex flex-col justify-between text-white"
                  style={{ backgroundColor: tpl.accentColor || '#2563eb' }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                      {tpl.layoutStyle}
                    </span>
                    <span className="text-xs font-extrabold bg-black/30 px-2.5 py-0.5 rounded-full">
                      {tpl.price === 0 ? 'Free' : formatINR(tpl.price)}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-80">VECTOR PDF THEME</p>
                    <p className="text-base font-extrabold">{tpl.name}</p>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-xs text-gray-600 leading-relaxed">{tpl.description}</p>
                  <p className="text-[11px] font-semibold text-gray-400 mt-4 flex items-center gap-1.5">
                    <Lock size={12} /> Instant in-app unlock
                  </p>
                </div>
              </TiltCard3D>
            ))}
          </div>
        </section>
      )}

      {/* ENTERPRISE SECURITY STRIP */}
      <section className="py-14 px-6 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Strict Tenant Isolation',
              desc: 'Every agency operates in an isolated database partition with JWT role guards.',
            },
            {
              icon: Layers,
              title: 'Automated Audit Trails',
              desc: 'Every payment proof, plan change, and credential update is timestamped.',
            },
            {
              icon: Award,
              title: '99.9% Cloud Uptime',
              desc: 'Built on modern Node.js, MongoDB & Python engines for instant response.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-4"
            >
              <div className="p-3 rounded-xl bg-blue-500/20 text-blue-300 shrink-0">
                <Icon size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold">{title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-24 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-gray-50/70 rounded-2xl border border-gray-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-gray-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={17}
                      className={`text-gray-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs text-gray-600 leading-relaxed border-t border-gray-200/70 pt-3 bg-white">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT & SALES INQUIRY SECTION */}
      <ContactSection />

      {/* ENTERPRISE CTA BANNER */}
      <section className="px-6 pb-20">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-10 sm:p-14 text-white text-center space-y-5 shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Ready to put your agency billing on autopilot?
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Pick a plan today and receive your workspace credentials in your inbox within seconds.
          </p>
          <div className="pt-2">
            <a
              href="#pricing"
              className="px-8 py-3.5 bg-white text-slate-950 hover:bg-blue-50 font-extrabold rounded-xl text-sm shadow-lg inline-flex items-center gap-2"
            >
              Get Instant Access <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-14 px-6 bg-slate-950 text-slate-400 text-xs border-t border-white/10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                  F
                </div>
                {LEGAL_INFO.brandName}
              </div>
              <p className="text-slate-400 leading-relaxed max-w-xs">
                Agency billing and proposal OS with 3-tier quotations, auto-synced GST invoices,
                scannable UPI QR codes, and client portals.
              </p>
            </div>

            {/* Product */}
            <div className="space-y-2.5">
              <p className="text-white font-bold uppercase tracking-wider text-[11px]">Product</p>
              <ul className="space-y-2">
                <li>
                  <a href="#workflow" className="hover:text-white transition-colors">
                    Workflow
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Capabilities
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white transition-colors">
                    Pricing &amp; Plans
                  </a>
                </li>
                <li>
                  <a href="#templates" className="hover:text-white transition-colors">
                    Template Store
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal & Policies (Razorpay KYC) */}
            <div className="space-y-2.5">
              <p className="text-white font-bold uppercase tracking-wider text-[11px]">
                Legal &amp; Policies
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/privacy-policy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className="hover:text-white transition-colors">
                    Refund, Cancellation &amp; Delivery
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support & Contact */}
            <div className="space-y-2.5">
              <p className="text-white font-bold uppercase tracking-wider text-[11px]">
                Contact &amp; Access
              </p>
              <ul className="space-y-2">
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact &amp; Sales
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${LEGAL_INFO.supportEmail}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {LEGAL_INFO.supportEmail}
                  </a>
                </li>
                {LEGAL_INFO.supportPhone && <li>{LEGAL_INFO.supportPhone}</li>}
                <li className="text-slate-500">{LEGAL_INFO.businessAddress}</li>
                <li className="pt-1">
                  <Link to="/login" className="text-blue-400 hover:underline font-semibold">
                    Workspace Login →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-1.5">
              <Globe size={13} /> © {new Date().getFullYear()} {LEGAL_INFO.productTitle}. Operated by{' '}
              {LEGAL_INFO.legalEntityName}.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link to="/refund-policy" className="hover:text-white transition-colors">
                Refunds
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Checkout Modal */}
      {selectedPlan && (
        <CheckoutModal
          plan={selectedPlan}
          billingCycle={billingCycle}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  );
};

export default LandingPage;