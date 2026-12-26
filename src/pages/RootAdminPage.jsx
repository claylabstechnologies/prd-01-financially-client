import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  IndianRupee,
  FileText,
  Power,
  Trash2,
  RefreshCw,
  Building2,
  CheckCircle2,
  Ban,
  Sliders,
  Megaphone,
  KeyRound,
  UserPlus,
  X,
  ChevronDown,
  ChevronRight,
  Receipt,
  Eye,
  TrendingUp,
  ScrollText,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Card from '../components/common/Card';
import TableToolbar from '../components/common/TableToolbar';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useSystemConfig } from '../context/SystemConfigContext';
import AdminMonetizationManager from '../components/admin/AdminMonetizationManager';
import AdminLeadsManager from '../components/admin/AdminLeadsManager';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const SECTION_META = {
  overview: {
    title: 'Platform Overview & MRR Analytics',
    subtitle: 'Track Monthly Recurring Revenue, tenant growth, and plan distribution.',
  },
  tenants: {
    title: 'Tenants & Access Control',
    subtitle: 'Create Business Admins, issue Temp Admin creds, impersonate workspaces, or suspend accounts.',
  },
  data: {
    title: 'Global Data Explorer',
    subtitle: 'Inspect client-grouped quotations, invoices, and platform-wide records.',
  },
  leads: {
    title: 'Website Contact Leads',
    subtitle: 'Review landing page inquiries, send direct email replies, and provision trial workspaces.',
  },
  controls: {
    title: 'Master Switches & Broadcast',
    subtitle: 'Control global feature flags, maintenance mode, and live announcements.',
  },
  audit: {
    title: 'Live Audit Logs',
    subtitle: 'Complete security trail of all administrative actions across the platform.',
  },
  plans: {
    title: 'Subscription Plans & Template Store',
    subtitle: 'Configure pricing tiers, feature gates, lifetime deals, and PDF template add-ons.',
  },
};

const RootAdminPage = ({ section = 'overview' }) => {
  const { user: currentUser, impersonateTenant } = useAuth();
  const { showToast, confirmDelete } = useToast();
  const { config, setConfig } = useSystemConfig();
  const navigate = useNavigate();

  const isRootAdmin = currentUser?.role === 'root_admin';

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [globalData, setGlobalData] = useState({ clients: [], quotations: [], invoices: [] });

  const [dataSubTab, setDataSubTab] = useState('grouped');
  const [expandedClient, setExpandedClient] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Create Business Admin Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    plan: 'Pro',
  });

  // Create Temp Admin Modal
  const [showTempModal, setShowTempModal] = useState(false);
  const [newTempAdmin, setNewTempAdmin] = useState({
    name: '',
    email: '',
    password: '',
    expiresInHours: 24,
  });

  // Force Reset Password Modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const fetchAdminData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [statsRes, analyticsRes, usersRes, dataRes, logsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/analytics'),
        API.get('/admin/users'),
        API.get('/admin/global-data'),
        API.get('/admin/audit-logs'),
      ]);
      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data || []);
      setGlobalData(dataRes.data || { clients: [], quotations: [], invoices: [] });
      setAuditLogs(logsRes.data || []);
    } catch (error) {
      console.error('Root Admin fetch error:', error);
      showToast(error.response?.data?.message || 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [section]);

  // --- Tenant & Temp Admin Actions ---
  const handleImpersonate = async (targetUser) => {
    if (!isRootAdmin) return;
    try {
      await impersonateTenant(targetUser._id);
      showToast(`Viewing workspace as ${targetUser.name}`, 'info');
      navigate('/');
    } catch (error) {
      showToast(error.response?.data?.message || 'Impersonation failed.', 'error');
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/admin/users', newTenant);
      setUsers((prev) => [res.data, ...prev]);
      setShowCreateModal(false);
      setNewTenant({ name: '', email: '', password: '', companyName: '', plan: 'Pro' });
      fetchAdminData();
      showToast(`Business Admin "${res.data.name}" created!`, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create account.', 'error');
    }
  };

  const handleCreateTempAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/admin/temp-admins', newTempAdmin);
      setUsers((prev) => [res.data, ...prev]);
      setShowTempModal(false);
      setNewTempAdmin({ name: '', email: '', password: '', expiresInHours: 24 });
      fetchAdminData();
      showToast(`Temp Admin "${res.data.name}" created!`, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create temp admin.', 'error');
    }
  };

  const handlePlanChange = async (userId, plan) => {
    if (!isRootAdmin) return;
    try {
      const res = await API.put(`/admin/users/${userId}/plan`, { plan });
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.data : u)));
      fetchAdminData();
      showToast(`Plan updated to ${plan}.`, 'success');
    } catch (error) {
      showToast('Failed to update plan.', 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget || !isRootAdmin) return;
    try {
      const res = await API.put(`/admin/users/${resetTarget._id}/reset-password`, { newPassword });
      showToast(res.data.message || 'Password reset successfully!', 'success');
      setResetTarget(null);
      setNewPassword('');
    } catch (error) {
      showToast(error.response?.data?.message || 'Password reset failed.', 'error');
    }
  };

  const handleToggleStatus = async (targetUser) => {
    if (!isRootAdmin) return;
    try {
      const res = await API.put(`/admin/users/${targetUser._id}/toggle`);
      setUsers((prev) => prev.map((u) => (u._id === targetUser._id ? res.data : u)));
      fetchAdminData();
      showToast(
        `${targetUser.name} is now ${res.data.isActive ? 'Active' : 'Suspended'}.`,
        res.data.isActive ? 'success' : 'info'
      );
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update status.', 'error');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!isRootAdmin) return;
    const isTemp = targetUser.role === 'temp_admin';
    const confirmed = await confirmDelete(
      isTemp
        ? `Revoke and permanently delete Temp Admin "${targetUser.name}" (${targetUser.email})?`
        : `Permanently delete ${targetUser.name} (${targetUser.email})? This cannot be undone.`,
      isTemp ? 'Revoke Temp Credentials' : 'Delete SaaS Account'
    );
    if (!confirmed) return;

    try {
      await API.delete(`/admin/users/${targetUser._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
      fetchAdminData();
      showToast(isTemp ? 'Temp admin credentials revoked.' : 'Account deleted successfully.', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete account.', 'error');
    }
  };

  const handleSaveConfig = async (updatedConfig) => {
    if (!isRootAdmin) return;
    setSavingConfig(true);
    try {
      const res = await API.put('/admin/config', updatedConfig);
      setConfig(res.data);
      showToast('Master system settings updated live!', 'success');
    } catch (error) {
      showToast('Failed to update system configuration.', 'error');
    } finally {
      setSavingConfig(false);
    }
  };

  const toggleSwitch = (field) => {
    if (!isRootAdmin) return;
    const updated = { ...config, [field]: !config[field] };
    setConfig(updated);
    handleSaveConfig(updated);
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.companyName?.toLowerCase().includes(q);
      const matchesFilter =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Active'
          ? u.isActive
          : statusFilter === 'Suspended'
          ? !u.isActive
          : u.role === statusFilter;
      return matchesSearch && matchesFilter;
    });
  }, [users, searchQuery, statusFilter]);

  const groupedClientData = useMemo(() => {
    return globalData.clients.map((client) => {
      const clientQuotes = globalData.quotations.filter(
        (q) => q.clientName?.trim().toLowerCase() === client.name?.trim().toLowerCase()
      );
      const clientInvoices = globalData.invoices.filter(
        (inv) => inv.clientName?.trim().toLowerCase() === client.name?.trim().toLowerCase()
      );
      const totalBilled = clientInvoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
      const totalPending = clientInvoices.reduce((sum, i) => sum + (Number(i.pending) || 0), 0);

      return { ...client, quotes: clientQuotes, invoices: clientInvoices, totalBilled, totalPending };
    });
  }, [globalData]);

  const userFilters = [
    { label: 'All', value: 'All', count: users.length },
    { label: 'Business Admins', value: 'business_admin', count: users.filter((u) => u.role === 'business_admin').length },
    { label: 'Temp Admins', value: 'temp_admin', count: users.filter((u) => u.role === 'temp_admin').length },
    { label: 'Active', value: 'Active', count: users.filter((u) => u.isActive).length },
    { label: 'Suspended', value: 'Suspended', count: users.filter((u) => !u.isActive).length },
  ];

  const meta = SECTION_META[section] || SECTION_META.overview;

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-gray-200 rounded-xl" />
            ))}
          </div>
          <div className="h-80 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-7">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2 ${
              isRootAdmin ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            <ShieldCheck size={13} />
            {isRootAdmin ? 'Root Admin Master Control' : 'Temp Admin Console (Read-Only)'}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{meta.title}</h1>
          <p className="text-gray-500 text-sm mt-1">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchAdminData(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>

          {isRootAdmin && (
            <>
              <button
                type="button"
                onClick={() => setShowTempModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-100 rounded-lg hover:bg-amber-200 transition-colors"
              >
                <Clock size={14} /> Create Temp Admin
              </button>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 shadow-sm transition-colors"
              >
                <UserPlus size={14} /> Add Business Admin
              </button>
            </>
          )}
        </div>
      </div>

      {/* SECTION 1: OVERVIEW & MRR ANALYTICS */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="border-l-4 border-l-purple-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">SaaS MRR</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{formatINR(analytics?.totalMRR)}</h3>
                </div>
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl"><TrendingUp size={20} /></div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Projected ARR: <strong className="text-purple-700">{formatINR(analytics?.arr)}</strong>
              </p>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">SaaS Tenants</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{stats?.totalTenants || 0}</h3>
                </div>
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Building2 size={20} /></div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                <span className="text-emerald-600 font-semibold">{stats?.activeTenants || 0} Active</span> •{' '}
                <span className="text-red-500 font-semibold">{stats?.suspendedTenants || 0} Suspended</span>
              </p>
            </Card>

            <Card className="border-l-4 border-l-emerald-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Platform Volume</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{formatINR(stats?.totalRevenueCollected)}</h3>
                </div>
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><IndianRupee size={20} /></div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Billed: <strong className="text-gray-700">{formatINR(stats?.totalRevenueBilled)}</strong>
              </p>
            </Card>

            <Card className="border-l-4 border-l-amber-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Docs</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1.5">
                    {(stats?.totalQuotes || 0) + (stats?.totalInvoices || 0)}
                  </h3>
                </div>
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><FileText size={20} /></div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                {stats?.totalClients || 0} Clients • {stats?.totalInvoices || 0} Invoices
              </p>
            </Card>
          </div>

          {/* Recharts Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <h2 className="text-base font-bold text-gray-900 mb-1">MRR Growth Trend (Last 6 Months)</h2>
              <p className="text-xs text-gray-500 mb-4">Cumulative Monthly Recurring Revenue from active subscriptions</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.monthlyTrend || []}>
                    <defs>
                      <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9333ea" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Area
                      type="monotone"
                      dataKey="mrr"
                      name="MRR"
                      stroke="#9333ea"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#mrrGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h2 className="text-base font-bold text-gray-900 mb-1">Tenants by Plan</h2>
              <p className="text-xs text-gray-500 mb-4">Active distribution across tiers</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.planDistribution || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Tenants" fill="#2563eb" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 2: TENANTS & TEMP ADMIN ACCESS */}
      {section === 'tenants' && (
        <Card className="overflow-x-auto p-0">
          <TableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            placeholder="Search by name, email, or company..."
            filters={userFilters}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                <th className="py-3.5 px-4 font-semibold">User & Email</th>
                <th className="py-3.5 px-4 font-semibold">Company / Access</th>
                <th className="py-3.5 px-4 font-semibold">Plan</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Master Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredUsers.map((u) => {
                const isSelf = u._id === currentUser?._id;
                const isTemp = u.role === 'temp_admin';
                const isExpired = isTemp && u.expiresAt && new Date() > new Date(u.expiresAt);

                return (
                  <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-gray-800">
                        {u.name}{' '}
                        {u.role === 'root_admin' && (
                          <span className="ml-1 text-[10px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                            Root
                          </span>
                        )}
                        {isTemp && (
                          <span className="ml-1 text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                            Temp Admin
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                      {isTemp && u.expiresAt && (
                        <p className={`text-[11px] mt-0.5 ${isExpired ? 'text-red-500 font-semibold' : 'text-amber-600'}`}>
                          {isExpired ? 'Expired: ' : 'Expires: '}
                          {new Date(u.expiresAt).toLocaleString('en-IN')}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">{u.companyName || '—'}</td>
                    <td className="py-3.5 px-4">
                      {u.role === 'root_admin' ? (
                        <span className="text-xs font-semibold text-purple-600">Master</span>
                      ) : isTemp ? (
                        <span className="text-xs font-semibold text-amber-700">Read-Only</span>
                      ) : !isRootAdmin ? (
                        <span className="text-xs font-semibold text-gray-700">{u.plan || 'Pro'}</span>
                      ) : (
                        <select
                          value={u.plan || 'Pro'}
                          onChange={(e) => handlePlanChange(u._id, e.target.value)}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                          <option value="Free">Free (₹0)</option>
                          <option value="Pro">Pro (₹999)</option>
                          <option value="Enterprise">Enterprise (₹2,999)</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {isExpired ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                          <Clock size={12} /> Expired
                        </span>
                      ) : u.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                          <CheckCircle2 size={12} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700">
                          <Ban size={12} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!isRootAdmin ? (
                        <span className="text-xs text-gray-400">Read-Only</span>
                      ) : isSelf ? (
                        <span className="text-xs text-gray-400">Protected</span>
                      ) : isTemp ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                          title="Revoke & Delete Temp Credentials"
                        >
                          <Trash2 size={13} /> Revoke Creds
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleImpersonate(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                            title="Login as this Business Admin"
                          >
                            <Eye size={13} /> Login As
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetTarget(u)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Force Reset Password"
                          >
                            <KeyRound size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              u.isActive
                                ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            <Power size={13} /> {u.isActive ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Account"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {/* SECTION 3: GLOBAL DATA EXPLORER */}
      {section === 'data' && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-800">Platform-Wide Records</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'grouped', label: `Client-Wise (${groupedClientData.length})` },
                { id: 'invoices', label: `Invoices (${globalData.invoices.length})` },
                { id: 'quotations', label: `Quotations (${globalData.quotations.length})` },
                { id: 'clients', label: `Clients (${globalData.clients.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDataSubTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    dataSubTab === tab.id
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {dataSubTab === 'grouped' && (
            <div className="divide-y divide-gray-100">
              {groupedClientData.length === 0 ? (
                <div className="p-10 text-center text-sm text-gray-400">No client records found yet.</div>
              ) : (
                groupedClientData.map((client) => {
                  const isOpen = expandedClient === client._id;
                  return (
                    <div key={client._id}>
                      <button
                        type="button"
                        onClick={() => setExpandedClient(isOpen ? null : client._id)}
                        className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-gray-50/80 text-left transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="p-1 rounded-lg bg-gray-100 text-gray-600">
                            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{client.name}</p>
                            <p className="text-xs text-gray-400">{client.email || 'No email'}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="px-2.5 py-1 rounded-full font-semibold bg-purple-50 text-purple-700">
                            {client.quotes.length} Quote{client.quotes.length !== 1 ? 's' : ''}
                          </span>
                          <span className="px-2.5 py-1 rounded-full font-semibold bg-blue-50 text-blue-700">
                            {client.invoices.length} Invoice{client.invoices.length !== 1 ? 's' : ''}
                          </span>
                          <div className="text-right min-w-[110px]">
                            <p className="font-bold text-gray-900">{formatINR(client.totalBilled)}</p>
                            <p className={`text-[11px] font-semibold ${client.totalPending > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                              {client.totalPending > 0 ? `Pending: ${formatINR(client.totalPending)}` : 'All Settled'}
                            </p>
                          </div>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-6 pb-5 pt-2 bg-gray-50/70 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="px-4 py-2.5 bg-purple-50/60 border-b border-gray-100 flex items-center gap-2 text-xs font-bold text-purple-800">
                              <FileText size={14} /> Quotations ({client.quotes.length})
                            </div>
                            {client.quotes.length === 0 ? (
                              <p className="p-4 text-xs text-gray-400">No quotations for this client.</p>
                            ) : (
                              <div className="divide-y divide-gray-100">
                                {client.quotes.map((q) => (
                                  <div key={q._id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                                    <div>
                                      <p className="font-semibold text-gray-800">{q.selectedTier || 'Standard'} Package</p>
                                      <p className="text-[11px] text-gray-400">
                                        {q.timeline || 'No timeline'} • {new Date(q.createdAt).toLocaleDateString('en-IN')}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-bold text-gray-900">{formatINR(q.totalAmount)}</p>
                                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                                        {q.status || 'Saved'}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="px-4 py-2.5 bg-blue-50/60 border-b border-gray-100 flex items-center gap-2 text-xs font-bold text-blue-800">
                              <Receipt size={14} /> Invoices ({client.invoices.length})
                            </div>
                            {client.invoices.length === 0 ? (
                              <p className="p-4 text-xs text-gray-400">No invoices for this client.</p>
                            ) : (
                              <div className="divide-y divide-gray-100">
                                {client.invoices.map((inv) => (
                                  <div key={inv._id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                                    <div>
                                      <p className="font-semibold text-gray-800">{inv.invoiceNumber || 'INV'}</p>
                                      <p className="text-[11px] text-gray-400">
                                        Due: {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN') : '--'}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-bold text-gray-900">
                                        {formatINR(inv.totalAmount)}{' '}
                                        {inv.pending > 0 && <span className="text-red-500">(Due: {formatINR(inv.pending)})</span>}
                                      </p>
                                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                                        {inv.status}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          <div className="overflow-x-auto">
            {dataSubTab === 'invoices' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Pending</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {globalData.invoices.map((inv) => (
                    <tr key={inv._id}>
                      <td className="py-3 px-4 font-medium">{inv.invoiceNumber || 'INV'}</td>
                      <td className="py-3 px-4">{inv.clientName}</td>
                      <td className="py-3 px-4 font-semibold">{formatINR(inv.totalAmount)}</td>
                      <td className="py-3 px-4 text-red-600 font-semibold">{formatINR(inv.pending)}</td>
                      <td className="py-3 px-4 text-xs font-semibold">{inv.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {dataSubTab === 'quotations' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Tier</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {globalData.quotations.map((q) => (
                    <tr key={q._id}>
                      <td className="py-3 px-4 font-medium">{q.clientName}</td>
                      <td className="py-3 px-4">{q.selectedTier || 'Standard'}</td>
                      <td className="py-3 px-4 font-semibold">{formatINR(q.totalAmount)}</td>
                      <td className="py-3 px-4 text-xs font-semibold">{q.status || 'Saved'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {dataSubTab === 'clients' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Min Quote</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {globalData.clients.map((c) => (
                    <tr key={c._id}>
                      <td className="py-3 px-4 font-medium">{c.name}</td>
                      <td className="py-3 px-4 text-gray-500">{c.email}</td>
                      <td className="py-3 px-4 font-semibold">{formatINR(c.minAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      {/* SECTION 4: WEBSITE CONTACT LEADS (ROOT ADMIN ONLY) */}
      {section === 'leads' && isRootAdmin && <AdminLeadsManager />}

      {/* SECTION 5: MASTER SWITCHES & BROADCAST (ROOT ADMIN ONLY) */}
      {section === 'controls' && isRootAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sliders size={18} className="text-purple-600" /> Global Feature Kill Switches
            </h2>
            {[
              { key: 'maintenanceMode', title: 'Maintenance Mode (Lock Platform)', desc: 'Immediately locks out all Business Admins.', danger: true },
              { key: 'allowNewRegistrations', title: 'Allow New Signups', desc: 'Enable or pause public account creation.' },
              { key: 'enableAutoQuoteEngine', title: 'Python Smart Quotation Engine', desc: 'Allow automated 3-tier quotation generation.' },
              { key: 'enableEmailReminders', title: 'Automated Email Reminders', desc: 'Allow PDF emails and payment reminders.' },
            ].map((item) => {
              const active = Boolean(config[item.key]);
              return (
                <div
                  key={item.key}
                  className={`flex items-center justify-between p-4 rounded-xl border ${
                    item.danger && active ? 'bg-red-50/70 border-red-200' : 'bg-gray-50/70 border-gray-200'
                  }`}
                >
                  <div className="pr-4">
                    <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSwitch(item.key)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      active ? (item.danger ? 'bg-red-600 justify-end' : 'bg-purple-600 justify-end') : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              );
            })}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Megaphone size={18} className="text-blue-600" /> Global Broadcast Banner
            </h2>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-sm font-semibold text-gray-800">Show Banner to All Users</span>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    broadcastBanner: { ...prev.broadcastBanner, enabled: !prev.broadcastBanner?.enabled },
                  }))
                }
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  config.broadcastBanner?.enabled ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            <select
              value={config.broadcastBanner?.type || 'info'}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  broadcastBanner: { ...prev.broadcastBanner, type: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-white"
            >
              <option value="info">Info (Blue)</option>
              <option value="warning">Warning (Amber)</option>
              <option value="danger">Urgent Alert (Red)</option>
            </select>

            <textarea
              rows="3"
              value={config.broadcastBanner?.message || ''}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  broadcastBanner: { ...prev.broadcastBanner, message: e.target.value },
                }))
              }
              placeholder="e.g. Scheduled maintenance tonight at 11:30 PM IST."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
            />

            <button
              type="button"
              disabled={savingConfig}
              onClick={() => handleSaveConfig(config)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-60"
            >
              {savingConfig ? 'Publishing...' : 'Publish Broadcast Settings'}
            </button>
          </Card>
        </div>
      )}

      {/* SECTION 6: LIVE AUDIT LOGS */}
      {section === 'audit' && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <ScrollText size={18} className="text-purple-600" />
            <h2 className="text-base font-bold text-gray-800">Recent Platform Events ({auditLogs.length})</h2>
          </div>
          {auditLogs.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-400">No audit events recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {auditLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            log.severity === 'danger'
                              ? 'bg-red-50 text-red-700'
                              : log.severity === 'warning'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-800">{log.target}</td>
                      <td className="py-3 px-4 text-xs text-gray-600">{log.details}</td>
                      <td className="py-3 px-4 text-xs text-gray-500">{log.actorName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* SECTION 7: SUBSCRIPTION PLANS & TEMPLATE STORE */}
      {section === 'plans' && isRootAdmin && <AdminMonetizationManager />}

      {/* Create Business Admin Modal */}
      {showCreateModal && isRootAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Create Business Admin</h3>
              <button type="button" onClick={() => setShowCreateModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreateTenant} className="space-y-3.5">
              <input type="text" required placeholder="Full Name" value={newTenant.name} onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl" />
              <input type="text" placeholder="Company / Agency Name" value={newTenant.companyName} onChange={(e) => setNewTenant({ ...newTenant, companyName: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl" />
              <input type="email" required placeholder="Email Address" value={newTenant.email} onChange={(e) => setNewTenant({ ...newTenant, email: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl" />
              <input type="password" required minLength={6} placeholder="Initial Password (min 6 chars)" value={newTenant.password} onChange={(e) => setNewTenant({ ...newTenant, password: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl" />
              <select value={newTenant.plan} onChange={(e) => setNewTenant({ ...newTenant, plan: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-white">
                <option value="Free">Free Plan (₹0)</option>
                <option value="Pro">Pro Plan (₹999/mo)</option>
                <option value="Enterprise">Enterprise Plan (₹2,999/mo)</option>
              </select>
              <button type="submit" className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-xl">Create Account</button>
            </form>
          </div>
        </div>
      )}

      {/* Create Temp Admin Modal */}
      {showTempModal && isRootAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          onClick={() => setShowTempModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-base font-bold text-gray-900">Generate Temporary Admin</h3>
              <button type="button" onClick={() => setShowTempModal(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Temp Admins get <strong>read-only access</strong> to Overview, Tenants, Global Data & Audit Logs. They cannot modify, impersonate, or delete anything.
            </p>
            <form onSubmit={handleCreateTempAdmin} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Temp Admin Name"
                value={newTempAdmin.name}
                onChange={(e) => setNewTempAdmin({ ...newTempAdmin, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
              />
              <input
                type="email"
                required
                placeholder="Temp Email (e.g. temp1@financialy.com)"
                value={newTempAdmin.email}
                onChange={(e) => setNewTempAdmin({ ...newTempAdmin, email: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Temporary Password (min 6 chars)"
                value={newTempAdmin.password}
                onChange={(e) => setNewTempAdmin({ ...newTempAdmin, password: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
              />
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Auto-Expire After
                </label>
                <select
                  value={newTempAdmin.expiresInHours}
                  onChange={(e) =>
                    setNewTempAdmin({ ...newTempAdmin, expiresInHours: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                >
                  <option value={6}>6 Hours</option>
                  <option value={24}>24 Hours (1 Day)</option>
                  <option value={72}>3 Days</option>
                  <option value={168}>7 Days</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-xl"
              >
                Create Restricted Temp Credentials
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Force Reset Password Modal */}
      {resetTarget && isRootAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4" onClick={() => setResetTarget(null)}>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-sm w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-base font-bold text-gray-900">Force Password Reset</h3>
              <button type="button" onClick={() => setResetTarget(null)}><X size={18} className="text-gray-400" /></button>
            </div>
            <p className="text-xs text-gray-500 mb-4">Set a new password for <strong>{resetTarget.email}</strong></p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <input type="password" required minLength={6} placeholder="New password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl" />
              <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl">Update Password</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RootAdminPage;