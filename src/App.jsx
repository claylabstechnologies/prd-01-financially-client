import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AlertTriangle, Megaphone, LogOut, Eye, ArrowLeft } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import InvoicesPage from './pages/InvoicesPage';
import QuotationsPage from './pages/QuotationPage';
import SettingsPage from './pages/SettingsPage';
import RootAdminPage from './pages/RootAdminPage';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import ForcePasswordModal from './components/auth/ForcePasswordModal';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SystemConfigProvider, useSystemConfig } from './context/SystemConfigContext';
import CommandPalette from './components/common/CommandPalette';
import ClientPortalPage from './pages/ClientPortalPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import RefundPolicyPage from './pages/RefundPolicyPage';

const WorkspaceShell = () => {
  const { user, logout, isImpersonating, exitImpersonation } = useAuth();
  const { config } = useSystemConfig();

  const isAdmin = user?.role === 'root_admin' || user?.role === 'temp_admin';

  if (config?.maintenanceMode && !isAdmin && !isImpersonating) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-100 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle size={28} />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Platform Under Maintenance</h1>
          <p className="text-sm text-gray-500">
            Financialy is currently undergoing scheduled maintenance. Please check back shortly.
          </p>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>
    );
  }

  const banner = config?.broadcastBanner;
  const bannerStyles = {
    info: 'bg-blue-600 text-white',
    warning: 'bg-amber-500 text-white',
    danger: 'bg-red-600 text-white',
  };

  return (
    <>
      <ForcePasswordModal />
      {!isAdmin && <CommandPalette />}
      <div className="flex h-screen bg-gray-50 text-gray-800 font-sans transition-colors duration-200">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          {isImpersonating && (
            <div className="px-4 py-2 bg-purple-700 text-white text-xs font-semibold flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="inline-flex items-center gap-2">
                <Eye size={14} />
                Impersonating Business Admin: <strong>{user?.name}</strong> ({user?.email})
              </span>
              <button
                type="button"
                onClick={exitImpersonation}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-purple-700 rounded-lg hover:bg-purple-50 font-bold"
              >
                <ArrowLeft size={13} /> Return to Root Admin
              </button>
            </div>
          )}

          {user?.role === 'temp_admin' && (
            <div className="px-4 py-2 bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0">
              <span>
                Restricted Temporary Admin Access (Read-Only)
                {user.expiresAt && ` • Expires: ${new Date(user.expiresAt).toLocaleString('en-IN')}`}
              </span>
            </div>
          )}

          {banner?.enabled && banner?.message && (
            <div
              className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 shrink-0 ${
                bannerStyles[banner.type] || bannerStyles.info
              }`}
            >
              <Megaphone size={14} />
              <span>{banner.message}</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {isAdmin ? (
              <Routes>
                <Route path="/" element={<RootAdminPage section="overview" />} />
                <Route path="/admin/tenants" element={<RootAdminPage section="tenants" />} />
                <Route path="/admin/data" element={<RootAdminPage section="data" />} />
                {user?.role === 'root_admin' && (
                  <>
                    <Route path="/admin/plans" element={<RootAdminPage section="plans" />} />
                    <Route path="/admin/leads" element={<RootAdminPage section="leads" />} />
                    <Route path="/admin/controls" element={<RootAdminPage section="controls" />} />
                  </>
                )}
                <Route path="/admin/audit-logs" element={<RootAdminPage section="audit" />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            ) : (
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/quotations" element={<QuotationsPage />} />
                <Route path="/invoices" element={<InvoicesPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const RootRouter = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/portal/:token" element={<ClientPortalPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-and-conditions" element={<TermsPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/*" element={user ? <WorkspaceShell /> : <LandingPage />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SystemConfigProvider>
            <Router>
              <RootRouter />
            </Router>
          </SystemConfigProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;