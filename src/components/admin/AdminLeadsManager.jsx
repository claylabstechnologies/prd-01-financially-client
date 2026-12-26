import { useState, useEffect } from 'react';
import {
  Mail,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Building2,
  Phone,
  Copy,
  Check,
  Loader2,
  Inbox,
  UserPlus,
} from 'lucide-react';
import Card from '../common/Card';
import API from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGES = {
  new: 'bg-blue-100 text-blue-700 border-blue-200',
  contacted: 'bg-amber-100 text-amber-700 border-amber-200',
  converted: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  archived: 'bg-gray-100 text-gray-600 border-gray-200',
};

const AdminLeadsManager = () => {
  const { showToast, confirmDelete } = useToast();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Reply Modal State
  const [replyLead, setReplyLead] = useState(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Convert to Trial Modal State
  const [trialLead, setTrialLead] = useState(null);
  const [trialDays, setTrialDays] = useState(14);
  const [trialPlan, setTrialPlan] = useState('Pro Agency');
  const [converting, setConverting] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const fetchLeads = async () => {
    try {
      const res = await API.get('/contact/admin');
      setLeads(res.data || []);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to load website inquiries.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const openReplyModal = (lead) => {
    setReplyLead(lead);
    setReplySubject(`Re: ${lead.subject || 'Your Financialy Inquiry'}`);
    setReplyBody(
      `Thanks for reaching out to Financialy! We reviewed your message regarding "${lead.subject}" and would love to help set up your agency workspace.`
    );
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyLead || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const res = await API.post(`/contact/admin/${replyLead._id}/reply`, {
        subject: replySubject,
        replyMessage: replyBody,
      });
      setLeads((prev) => prev.map((l) => (l._id === replyLead._id ? res.data.lead : l)));
      showToast(res.data.message || 'Reply sent!', 'success');
      setReplyLead(null);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send email reply.', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  const openTrialModal = (lead) => {
    setTrialLead(lead);
    setTrialDays(14);
    setTrialPlan('Pro Agency');
    setCreatedCredentials(null);
    setCopiedCreds(false);
  };

  const handleConvertTrial = async (e) => {
    e.preventDefault();
    if (!trialLead) return;
    setConverting(true);
    try {
      const res = await API.post(`/contact/admin/${trialLead._id}/convert-trial`, {
        trialDays,
        planName: trialPlan,
      });
      setLeads((prev) => prev.map((l) => (l._id === trialLead._id ? res.data.lead : l)));
      setCreatedCredentials(res.data.credentials);
      showToast(res.data.message || 'Trial workspace provisioned!', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to convert lead to trial.', 'error');
    } finally {
      setConverting(false);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      const res = await API.put(`/contact/admin/${leadId}`, { status: newStatus });
      setLeads((prev) => prev.map((l) => (l._id === leadId ? res.data : l)));
      showToast(`Lead marked as ${newStatus}.`, 'success');
    } catch (error) {
      showToast('Failed to update status.', 'error');
    }
  };

  const handleDeleteLead = async (lead) => {
    const ok = await confirmDelete(`Delete inquiry from "${lead.name}"?`, 'Delete Lead');
    if (!ok) return;
    try {
      await API.delete(`/contact/admin/${lead._id}`);
      setLeads((prev) => prev.filter((l) => l._id !== lead._id));
      showToast('Lead deleted.', 'success');
    } catch (error) {
      showToast('Failed to delete lead.', 'error');
    }
  };

  const copyCredentialsText = () => {
    if (!createdCredentials) return;
    const text = `Financialy Trial Workspace\nUser ID: ${createdCredentials.email}\nTemp Password: ${createdCredentials.tempPassword}\nPlan: ${createdCredentials.plan}`;
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    showToast('Credentials copied to clipboard!', 'success');
  };

  const counts = {
    all: leads.length,
    new: leads.filter((l) => l.status === 'new').length,
    contacted: leads.filter((l) => l.status === 'contacted').length,
    converted: leads.filter((l) => l.status === 'converted').length,
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      lead.name?.toLowerCase().includes(q) ||
      lead.email?.toLowerCase().includes(q) ||
      lead.company?.toLowerCase().includes(q) ||
      lead.message?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-gray-200 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Inquiries', value: counts.all, color: 'text-slate-900', bg: 'bg-white' },
          { label: 'New / Unread', value: counts.new, color: 'text-blue-600', bg: 'bg-blue-50/60' },
          { label: 'Replied', value: counts.contacted, color: 'text-amber-600', bg: 'bg-amber-50/60' },
          {
            label: 'Converted to Trial',
            value: counts.converted,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50/60',
          },
        ].map((stat) => (
          <Card key={stat.label} className={`${stat.bg} border border-gray-200`}>
            <p className="text-xs font-semibold text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-extrabold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-200">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'new', label: `New (${counts.new})` },
            { id: 'contacted', label: `Replied (${counts.contacted})` },
            { id: 'converted', label: `Converted (${counts.converted})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <Card className="py-14 text-center">
          <Inbox size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-semibold text-gray-600">No website inquiries found</p>
          <p className="text-xs text-gray-400 mt-1">
            Submissions from your public landing page contact form will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => (
            <Card key={lead._id} className="border border-gray-200 hover:border-gray-300 transition-all">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left: Lead Details & Message */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-gray-900">{lead.name}</h4>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        STATUS_BADGES[lead.status] || STATUS_BADGES.new
                      }`}
                    >
                      {lead.status}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock size={12} /> {new Date(lead.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1 font-medium text-blue-600">
                      <Mail size={13} /> {lead.email}
                    </span>
                    {lead.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={13} className="text-gray-400" /> {lead.phone}
                      </span>
                    )}
                    {lead.company && (
                      <span className="flex items-center gap-1">
                        <Building2 size={13} className="text-gray-400" /> {lead.company}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-gray-700 space-y-1">
                    <p className="font-bold text-gray-900">{lead.subject}</p>
                    <p className="whitespace-pre-wrap leading-relaxed">{lead.message}</p>
                  </div>

                  {lead.lastReplyMessage && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900">
                      <p className="font-bold text-[11px] uppercase text-amber-700 mb-0.5">
                        Last Reply Sent ({new Date(lead.repliedAt).toLocaleDateString('en-IN')}):
                      </p>
                      <p className="line-clamp-2">{lead.lastReplyMessage}</p>
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0 lg:w-48">
                  <button
                    type="button"
                    onClick={() => openReplyModal(lead)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                  >
                    <Send size={13} /> Reply via Email
                  </button>

                  {lead.status !== 'converted' ? (
                    <button
                      type="button"
                      onClick={() => openTrialModal(lead)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      <UserPlus size={13} /> Convert to Trial
                    </button>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 size={13} /> Trial Active
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                      className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-gray-200 rounded-xl bg-white text-gray-700"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteLead(lead)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl border border-gray-200"
                      title="Delete Inquiry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* MODAL 1: DIRECT EMAIL REPLY */}
      {replyLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setReplyLead(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-lg w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Reply to {replyLead.name}</h3>
                <p className="text-xs text-gray-500">To: {replyLead.email}</p>
              </div>
              <button type="button" onClick={() => setReplyLead(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSendReply} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Message</label>
                <textarea
                  rows="5"
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyLead(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl disabled:opacity-60"
                >
                  {sendingReply ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>{sendingReply ? 'Sending...' : 'Send Email Reply'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: 1-CLICK TRIAL WORKSPACE CONVERTER */}
      {trialLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setTrialLead(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                <Sparkles size={17} className="text-emerald-600" /> Provision Trial Workspace
              </h3>
              <button type="button" onClick={() => setTrialLead(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {!createdCredentials ? (
              <form onSubmit={handleConvertTrial} className="space-y-4">
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
                  <p>
                    <strong>Lead:</strong> {trialLead.name}
                  </p>
                  <p>
                    <strong>Workspace Email:</strong> {trialLead.email}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Trial Duration
                    </label>
                    <select
                      value={trialDays}
                      onChange={(e) => setTrialDays(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs font-semibold border border-gray-200 rounded-xl bg-white"
                    >
                      <option value={7}>7 Days Trial</option>
                      <option value={14}>14 Days Trial</option>
                      <option value={30}>30 Days Trial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Trial Plan Tier
                    </label>
                    <select
                      value={trialPlan}
                      onChange={(e) => setTrialPlan(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold border border-gray-200 rounded-xl bg-white"
                    >
                      <option value="Pro Agency">Pro Agency</option>
                      <option value="Enterprise">Enterprise</option>
                    </select>
                  </div>
                </div>

                <p className="text-[11px] text-gray-500">
                  This creates a Business Admin account with a temporary password and emails the login credentials directly to <strong>{trialLead.email}</strong>.
                </p>

                <button
                  type="submit"
                  disabled={converting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {converting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Creating Workspace...
                    </>
                  ) : (
                    <>
                      <UserPlus size={14} /> Create Trial & Email Credentials
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
                  <p className="font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 size={15} /> Workspace Active & Email Dispatched!
                  </p>
                  <p className="text-gray-700">
                    <strong>User ID:</strong> {createdCredentials.email}
                  </p>
                  <p className="text-gray-700">
                    <strong>Temp Password:</strong>{' '}
                    <code className="px-1.5 py-0.5 bg-white rounded border font-bold">
                      {createdCredentials.tempPassword}
                    </code>
                  </p>
                  <p className="text-gray-700">
                    <strong>Valid Until:</strong>{' '}
                    {new Date(createdCredentials.trialEndsAt).toLocaleDateString('en-IN')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={copyCredentialsText}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  {copiedCreds ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedCreds ? 'Copied!' : 'Copy Credentials'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeadsManager;