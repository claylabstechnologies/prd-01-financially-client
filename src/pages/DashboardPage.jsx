import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  IndianRupee,
  Clock,
  Users,
  FileText,
  AlertTriangle,
  Plus,
  ArrowUpRight,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import Card from '../components/common/Card';
import API from '../services/api';

const STATUS_COLORS = {
  Paid: '#10b981',
  'Partially Paid': '#f59e0b',
  Pending: '#3b82f6',
  Overdue: '#ef4444',
};

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const DashboardPage = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [clientsRes, quotesRes, invoicesRes] = await Promise.all([
        API.get('/clients'),
        API.get('/quotations'),
        API.get('/invoices'),
      ]);
      setClients(clientsRes.data || []);
      setQuotations(quotesRes.data || []);
      setInvoices(invoicesRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute all real-time analytics from DB data
  const analytics = useMemo(() => {
    const now = new Date();

    const totalBilled = invoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
    const totalCollected = invoices.reduce((sum, inv) => sum + (Number(inv.paid) || 0), 0);
    const totalPending = invoices.reduce((sum, inv) => sum + (Number(inv.pending) || 0), 0);
    const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    const overdueInvoices = invoices.filter(
      (inv) => inv.pending > 0 && inv.dueDate && new Date(inv.dueDate) < now
    );

    const sentQuotes = quotations.filter((q) => q.status === 'Sent').length;
    const totalQuotedValue = quotations.reduce((sum, q) => sum + (Number(q.totalAmount) || 0), 0);
    const avgDealValue = invoices.length > 0 ? Math.round(totalBilled / invoices.length) : 0;

    // 1. Last 6 Months Revenue Trend (Collected vs Pending)
    const monthsMap = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthsMap.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        month: d.toLocaleString('en-IN', { month: 'short' }),
        collected: 0,
        pending: 0,
      });
    }

    invoices.forEach((inv) => {
      const dateObj = new Date(inv.createdAt || inv.dueDate);
      const key = `${dateObj.getFullYear()}-${dateObj.getMonth()}`;
      const bucket = monthsMap.find((m) => m.key === key);
      if (bucket) {
        bucket.collected += Number(inv.paid) || 0;
        bucket.pending += Number(inv.pending) || 0;
      }
    });

    // 2. Invoice Status Breakdown for Donut Chart
    const statusCounts = { Paid: 0, 'Partially Paid': 0, Pending: 0, Overdue: 0 };
    invoices.forEach((inv) => {
      if (inv.status === 'Paid' || inv.pending === 0) {
        statusCounts.Paid += 1;
      } else if (inv.dueDate && new Date(inv.dueDate) < now) {
        statusCounts.Overdue += 1;
      } else if (inv.status === 'Partially Paid' || inv.status === 'Partial' || inv.paid > 0) {
        statusCounts['Partially Paid'] += 1;
      } else {
        statusCounts.Pending += 1;
      }
    });

    const statusData = Object.entries(statusCounts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));

    // 3. Top 5 Clients by Total Billed Revenue
    const clientRevMap = {};
    invoices.forEach((inv) => {
      const name = inv.clientName || 'Unknown';
      if (!clientRevMap[name]) {
        clientRevMap[name] = { name, total: 0, paid: 0, count: 0 };
      }
      clientRevMap[name].total += Number(inv.totalAmount) || 0;
      clientRevMap[name].paid += Number(inv.paid) || 0;
      clientRevMap[name].count += 1;
    });

    const topClients = Object.values(clientRevMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    // 4. Urgent / Unpaid Invoices sorted by earliest due date
    const urgentInvoices = invoices
      .filter((inv) => inv.pending > 0)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    return {
      totalBilled,
      totalCollected,
      totalPending,
      collectionRate,
      overdueCount: overdueInvoices.length,
      sentQuotes,
      totalQuotedValue,
      avgDealValue,
      monthlyTrend: monthsMap,
      statusData,
      topClients,
      urgentInvoices,
    };
  }, [clients, quotations, invoices]);

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 bg-gray-200 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-80 bg-gray-200 rounded-xl" />
            <div className="h-80 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Agency Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Real-time financial overview, revenue trends, and pending receivables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchDashboardData(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => navigate('/clients')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus size={14} /> New Client
          </button>
          <button
            type="button"
            onClick={() => navigate('/quotations')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
          >
            <Plus size={14} /> New Quote
          </button>
        </div>
      </div>

      {/* 4 Rich KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Collected Revenue */}
        <Card className="relative overflow-hidden border-l-4 border-l-emerald-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Revenue Collected</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{formatINR(analytics.totalCollected)}</h3>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Collection Rate</span>
              <span className="font-semibold text-emerald-600">{analytics.collectionRate}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${analytics.collectionRate}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Pending Receivables */}
        <Card className="relative overflow-hidden border-l-4 border-l-amber-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending Receivables</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{formatINR(analytics.totalPending)}</h3>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Clock size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            {analytics.overdueCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-semibold">
                <AlertTriangle size={12} /> {analytics.overdueCount} Overdue
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                <CheckCircle2 size={12} /> No Overdue Bills
              </span>
            )}
            <span className="text-gray-400">of {formatINR(analytics.totalBilled)} billed</span>
          </div>
        </Card>

        {/* Quotations Pipeline */}
        <Card className="relative overflow-hidden border-l-4 border-l-purple-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quotations Pipeline</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{quotations.length} Quotes</h3>
            </div>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <FileText size={20} />
            </div>
          </div>
          <div className="mt-4 flex justify-between items-center text-xs text-gray-500">
            <span>
              <strong className="text-purple-700">{analytics.sentQuotes}</strong> Sent to Clients
            </span>
            <span className="font-medium text-gray-700">{formatINR(analytics.totalQuotedValue)}</span>
          </div>
        </Card>

        {/* Active Clients */}
        <Card className="relative overflow-hidden border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Clients</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1.5">{clients.length}</h3>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
            <span>Avg. Invoice Value</span>
            <span className="font-semibold text-blue-600">{formatINR(analytics.avgDealValue)}</span>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Trend (Area Chart) */}
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap justify-between items-center mb-6 gap-2">
            <div>
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-600" /> Revenue vs Pending (Last 6 Months)
              </h2>
              <p className="text-xs text-gray-500">Monthly cashflow collected compared to outstanding dues</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Collected
              </span>
              <span className="flex items-center gap-1.5 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  tickFormatter={(val) => (val >= 1000 ? `₹${val / 1000}k` : `₹${val}`)}
                />
                <Tooltip
                  formatter={(value, name) => [formatINR(value), name === 'collected' ? 'Collected' : 'Pending']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCollected)"
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPending)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Invoice Status Donut Chart */}
        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Invoice Status</h2>
            <p className="text-xs text-gray-500">Breakdown across {invoices.length} total invoices</p>
          </div>

          {analytics.statusData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-gray-400">
              No invoice data yet
            </div>
          ) : (
            <>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {analytics.statusData.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value} Invoice(s)`, name]}
                      contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100">
                {analytics.statusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs bg-gray-50 px-2.5 py-1.5 rounded-lg">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[item.name] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-bold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Bottom Actionable Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attention Required: Pending & Overdue Invoices */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Attention Required</h2>
              <p className="text-xs text-gray-500">Upcoming and overdue unpaid invoices</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
            >
              Manage All <ArrowUpRight size={14} />
            </button>
          </div>

          {analytics.urgentInvoices.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              All caught up! No pending invoices right now.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {analytics.urgentInvoices.map((inv) => {
                const isOverdue = inv.dueDate && new Date(inv.dueDate) < new Date();
                return (
                  <div key={inv._id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{inv.clientName}</p>
                      <p className="text-xs text-gray-400">
                        {inv.invoiceNumber || 'INV'} • Due{' '}
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN') : '--'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{formatINR(inv.pending)}</p>
                      <span
                        className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isOverdue ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isOverdue ? 'Overdue' : inv.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Top Clients by Revenue */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Top Clients by Revenue</h2>
              <p className="text-xs text-gray-500">Highest value accounts by total invoiced amount</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/clients')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
            >
              View Clients <ArrowUpRight size={14} />
            </button>
          </div>

          {analytics.topClients.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              Create your first invoice to see top client rankings.
            </div>
          ) : (
            <div className="space-y-4">
              {analytics.topClients.map((client, idx) => {
                const maxRev = analytics.topClients[0]?.total || 1;
                const widthPercent = Math.max(8, Math.round((client.total / maxRev) * 100));
                const paidPercent = client.total > 0 ? Math.round((client.paid / client.total) * 100) : 0;

                return (
                  <div key={client.name}>
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span className="font-semibold text-gray-800">
                        {idx + 1}. {client.name}{' '}
                        <span className="text-xs font-normal text-gray-400">({client.count} inv)</span>
                      </span>
                      <span className="font-bold text-gray-900">{formatINR(client.total)}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5 text-right">
                      {paidPercent}% collected ({formatINR(client.paid)})
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;