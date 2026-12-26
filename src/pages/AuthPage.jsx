import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Building2,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  FileCheck2,
  Loader2,
  ArrowRight,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API from '../services/api';

const AuthPage = () => {
  const [mode, setMode] = useState('login'); // login | register | forgot
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    otp: '',
    newPassword: '',
  });

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSendOtp = async () => {
    if (!formData.email) {
      showToast('Enter your registered email first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await API.post('/auth/send-otp', { email: formData.email });
      setOtpSent(true);
      showToast(res.data.message || '6-digit OTP sent to your email!', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send OTP.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const data = await login(formData.email, formData.password);
        showToast(`Welcome back, ${data.name}!`, 'success');
        navigate('/');
      } else if (mode === 'register') {
        const data = await register(formData);
        showToast(`Workspace ready for ${data.name}!`, 'success');
        navigate('/');
      } else if (mode === 'forgot') {
        if (!otpSent) {
          await handleSendOtp();
          return;
        }
        const res = await API.post('/auth/reset-password-otp', {
          email: formData.email,
          otp: formData.otp,
          newPassword: formData.newPassword,
        });
        showToast(res.data.message || 'Password reset successful! Please sign in.', 'success');
        setMode('login');
        setOtpSent(false);
        setFormData({ ...formData, password: '', otp: '', newPassword: '' });
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-950 font-sans overflow-hidden">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 -right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/30">
            F
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">Financialy</span>
            <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-white/10 border border-white/15 rounded-full text-blue-200">
              Agency OS
            </span>
          </div>
        </Link>

        <div className="relative z-10 my-auto space-y-8">
          <div className="max-w-md space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/25 text-blue-200 text-xs font-medium">
              <Sparkles size={13} /> Smart Quotations & Automated Billing
            </div>
            <h2 className="text-4xl font-bold leading-tight tracking-tight">
              Run your agency finances on{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-300">
                autopilot.
              </span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Generate itemized 3-tier quotations in seconds, auto-sync branded GST invoices, and
              collect payments faster with zero manual overhead.
            </p>
          </div>

          <div className="relative h-56 max-w-md">
            <div className="animate-float-slow absolute top-0 left-0 w-72 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-300">Monthly Collection</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                  <TrendingUp size={12} /> +24.8%
                </span>
              </div>
              <p className="text-2xl font-bold tracking-tight">₹4,85,000</p>
              <div className="mt-3 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="w-4/5 h-full bg-gradient-to-r from-blue-400 to-emerald-400 rounded-full" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">82% of billed invoices settled</p>
            </div>

            <div className="animate-float-delayed absolute bottom-0 right-0 w-64 p-3.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/15 shadow-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <FileCheck2 size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Invoice Auto-Synced</p>
                <p className="text-[11px] text-slate-400">PDF & UPI QR sent to client</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-5 text-xs text-slate-300 border-t border-white/10 pt-6">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-400" /> Vector PDF Exports
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-400" /> Email OTP Security
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-400" /> Multi-Tenant Isolation
          </span>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 bg-gray-50 relative">
        <div className="animate-fade-up w-full max-w-md bg-white rounded-3xl border border-gray-200/80 shadow-xl shadow-gray-200/60 p-8 sm:p-9">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
              <ArrowLeft size={13} /> Back to Pricing & Website
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'register'
                ? 'Create free trial account'
                : 'Reset password via OTP'}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {mode === 'login'
                ? 'Sign in with your email or purchased temporary credentials.'
                : mode === 'register'
                ? 'Set up your agency profile in less than a minute.'
                : 'Verify your email with a 6-digit code to set a new password.'}
            </p>
          </div>

          {/* Mode Switcher */}
          {mode !== 'forgot' && (
            <div className="relative grid grid-cols-2 p-1 mb-6 bg-gray-100 rounded-xl">
              <div
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm transition-transform duration-300 ease-out ${
                  mode === 'login' ? 'translate-x-0' : 'translate-x-[calc(100%+4px)]'
                }`}
              />
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`relative z-10 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  mode === 'login' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`relative z-10 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  mode === 'register' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-4 animate-fade-up">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Full Name</label>
                  <div className="relative group">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Bharani"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Company / Agency Name</label>
                  <div className="relative group">
                    <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Financialy Studio"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email Address</label>
              <div className="relative group">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@financialy.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                />
              </div>
            </div>

            {mode !== 'forgot' ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-700">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setOtpSent(false);
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      Forgot / Reset via OTP?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            ) : (
              otpSent && (
                <div className="space-y-4 animate-fade-up">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      6-Digit Email OTP
                    </label>
                    <div className="relative">
                      <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="otp"
                        required
                        maxLength={6}
                        value={formData.otp}
                        onChange={handleChange}
                        placeholder="123456"
                        className="w-full pl-10 pr-4 py-2.5 text-sm font-bold tracking-widest bg-gray-50/50 border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      New Permanent Password
                    </label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        name="newPassword"
                        required
                        minLength={6}
                        value={formData.newPassword}
                        onChange={handleChange}
                        placeholder="Minimum 6 characters"
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group w-full mt-3 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Processing...</span>
                </>
              ) : mode === 'forgot' ? (
                <>
                  <KeyRound size={16} />
                  <span>{otpSent ? 'Verify OTP & Set Password' : 'Send 6-Digit Email OTP'}</span>
                </>
              ) : (
                <>
                  {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                  <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Workspace'}</span>
                  <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800 pt-1"
              >
                ← Back to Sign In
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;