import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  RefreshCcw,
  Globe,
  Calendar,
  ChevronRight,
  Mail,
} from 'lucide-react';
import { LEGAL_INFO } from '../../config/legalConfig';

const POLICY_NAV = [
  { label: 'Privacy Policy', path: '/privacy-policy', icon: ShieldCheck },
  { label: 'Terms & Conditions', path: '/terms-and-conditions', icon: FileText },
  { label: 'Refund & Cancellation', path: '/refund-policy', icon: RefreshCcw },
];

const LegalLayout = ({
  title,
  subtitle,
  badge = 'Legal & Compliance',
  icon: Icon = ShieldCheck,
  activePath,
  sections = [],
  children,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activePath]);

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/30">
              F
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight">{LEGAL_INFO.brandName}</span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-white/10 text-blue-300 border border-white/10">
                Legal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-sm transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Dark Hero Banner */}
      <section className="bg-slate-950 text-white py-14 px-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold mb-4">
            <Icon size={14} /> {badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} /> Effective Date: <strong className="text-slate-200">{LEGAL_INFO.effectiveDate}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              Last Updated: <strong className="text-slate-200">{LEGAL_INFO.lastUpdated}</strong>
            </span>
            <span>Entity: <strong className="text-slate-200">{LEGAL_INFO.legalEntityName}</strong></span>
          </div>

          {/* Mobile / Quick Policy Switcher */}
          <div className="flex flex-wrap gap-2 mt-7 lg:hidden">
            {POLICY_NAV.map(({ label, path, icon: NavIcon }) => {
              const active = activePath === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <NavIcon size={13} /> {label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs space-y-1">
            <p className="px-2.5 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Legal Documents
            </p>
            {POLICY_NAV.map(({ label, path, icon: NavIcon }) => {
              const active = activePath === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <NavIcon size={14} /> {label}
                  </span>
                  {active && <ChevronRight size={14} />}
                </Link>
              );
            })}
          </div>

          {sections.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
              <p className="px-2.5 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                On This Page
              </p>
              <nav className="space-y-1">
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block px-2.5 py-1.5 rounded-lg text-xs text-gray-600 hover:text-blue-700 hover:bg-blue-50/70 transition-colors"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
            </div>
          )}

          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-2.5">
            <p className="text-xs font-bold">Need clarification?</p>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Reach our support team for billing, refunds, or data requests.
            </p>
            <a
              href={`mailto:${LEGAL_INFO.supportEmail}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-300 hover:text-blue-200 break-all"
            >
              <Mail size={13} className="shrink-0" /> {LEGAL_INFO.supportEmail}
            </a>
          </div>
        </aside>

        {/* Policy Document Card */}
        <article className="lg:col-span-9 bg-white rounded-3xl border border-gray-200 shadow-xs p-6 sm:p-10 space-y-8 text-sm text-gray-700 leading-relaxed">
          {children}
        </article>
      </main>

      {/* Footer */}
      <footer className="py-10 px-6 bg-slate-950 text-slate-400 text-xs border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-1.5">
            <Globe size={13} /> © {new Date().getFullYear()} {LEGAL_INFO.productTitle}.
          </p>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/refund-policy" className="hover:text-white transition-colors">
              Refund & Cancellation
            </Link>
            <Link to="/#contact" className="hover:text-white transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LegalLayout;