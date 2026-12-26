import { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  KeyRound,
  CheckCircle2,
  Loader2,
  Crown,
  Sparkles,
} from 'lucide-react';
import Card from '../common/Card';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const AccountSecurityCard = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  // Email Change via OTP State
  const [newEmail, setNewEmail] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);

  // Password Update State
  const [newPassword, setNewPassword] = useState('');
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const handleRequestEmailOtp = async (e) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setSendingEmailOtp(true);
    try {
      const res = await API.post('/auth/request-email-change', { newEmail });
      setEmailOtpSent(true);
      showToast(res.data.message || 'Verification OTP sent to new email!', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send OTP.', 'error');
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleVerifyEmailChange = async (e) => {
    e.preventDefault();
    setVerifyingEmailOtp(true);
    try {
      const res = await API.post('/auth/verify-email-change', { otp: emailOtp });
      showToast(res.data.message || 'Login email updated!', 'success');
      setNewEmail('');
      setEmailOtp('');
      setEmailOtpSent(false);
      await refreshUser();
    } catch (error) {
      showToast(error.response?.data?.message || 'Invalid or expired OTP.', 'error');
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    setUpdatingPwd(true);
    try {
      const res = await API.put('/auth/update-password', { newPassword });
      showToast(res.data.message || 'Password updated successfully!', 'success');
      setNewPassword('');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update password.', 'error');
    } finally {
      setUpdatingPwd(false);
    }
  };

  const planFeatures = user?.planId?.features;

  return (
    <div className="space-y-6 mt-8">
      {/* ACTIVE SUBSCRIPTION PLAN SUMMARY */}
      <Card className="border-l-4 border-l-purple-600 bg-gradient-to-r from-purple-50/50 via-white to-blue-50/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
              <Crown size={13} /> Active Subscription Plan
            </div>
            <h3 className="text-xl font-extrabold text-gray-900">
              {user?.planId?.name || user?.plan || 'Pro Agency'}
            </h3>
            <p className="text-xs text-gray-500">
              Billing:{' '}
              <strong className="uppercase text-gray-700">{user?.billingCycle || 'Active'}</strong>
              {user?.subscriptionEndsAt &&
                ` • Valid until ${new Date(user.subscriptionEndsAt).toLocaleDateString('en-IN')}`}
            </p>
          </div>

          {planFeatures && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 font-semibold text-gray-700">
                Clients: {planFeatures.maxClients === -1 ? 'Unlimited' : planFeatures.maxClients}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 font-semibold text-gray-700">
                Quotes/mo:{' '}
                {planFeatures.maxQuotesPerMonth === -1
                  ? 'Unlimited'
                  : planFeatures.maxQuotesPerMonth}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 font-semibold text-emerald-700 flex items-center gap-1">
                <Sparkles size={12} /> {(user?.unlockedTemplates || ['classic-blue']).length} PDF
                Themes Unlocked
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* CREDENTIAL & OTP VERIFICATION CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Change Login User ID (Email) via 6-Digit OTP */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail size={18} className="text-blue-600" />
            <h3 className="text-base font-bold text-gray-900">Change Login User ID (Email)</h3>
          </div>
          <p className="text-xs text-gray-500">
            Current Login ID: <strong className="text-gray-800">{user?.email}</strong>. Verify your
            new email with a 6-digit OTP to switch your User ID.
          </p>

          {!emailOtpSent ? (
            <form onSubmit={handleRequestEmailOtp} className="space-y-3">
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Enter new email address"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={sendingEmailOtp}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {sendingEmailOtp ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <ShieldCheck size={14} />
                )}
                <span>{sendingEmailOtp ? 'Sending OTP...' : 'Send 6-Digit Verification OTP'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyEmailChange} className="space-y-3">
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                OTP sent to <strong>{newEmail}</strong>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="w-full px-3.5 py-2.5 text-sm font-bold tracking-widest border border-gray-200 rounded-xl"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={verifyingEmailOtp}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                >
                  {verifyingEmailOtp ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={14} />
                  )}
                  <span>Confirm & Update Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEmailOtpSent(false)}
                  className="px-3 py-2 text-xs font-semibold text-gray-500 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Card>

        {/* Card 2: Change Password */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-purple-600" />
            <h3 className="text-base font-bold text-gray-900">Update Account Password</h3>
          </div>
          <p className="text-xs text-gray-500">
            Replace a temporary password or update your workspace password anytime.
          </p>

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (minimum 6 characters)"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={updatingPwd}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {updatingPwd ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              <span>{updatingPwd ? 'Updating...' : 'Save New Password'}</span>
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AccountSecurityCard; 