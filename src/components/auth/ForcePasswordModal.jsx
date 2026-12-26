import { useState } from 'react';
import { KeyRound, CheckCircle2, Loader2 } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ForcePasswordModal = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user?.mustChangePassword) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await API.put('/auth/update-password', { newPassword });
      showToast(res.data.message || 'Permanent password saved!', 'success');
      await refreshUser();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-md w-full p-7 space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <KeyRound size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Set Your Permanent Password</h3>
          <p className="text-xs text-gray-500 mt-1">
            You signed in using a temporary password. Create your own permanent password to secure your workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Permanent Password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            <span>{saving ? 'Updating...' : 'Save Permanent Password'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForcePasswordModal;