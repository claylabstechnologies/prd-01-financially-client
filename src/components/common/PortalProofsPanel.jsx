import { useState, useEffect, useMemo, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  ZoomIn,
  X,
  ShieldCheck,
  Loader2,
  RefreshCw,
  History,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Search,
} from 'lucide-react';
import API from '../../services/api';
import { useToast } from '../../context/ToastContext';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const STATUS_META = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-200',
    Icon: Clock,
  },
  verified: {
    label: 'Verified',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-red-100 text-red-700 border-red-200',
    Icon: XCircle,
  },
};

const PortalProofsPanel = ({ invoices = [], onVerified }) => {
  const { showToast } = useToast();
  const initializedRef = useRef(false);

  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Screenshot lightbox & inline reject modal
  const [previewItem, setPreviewItem] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const invoiceMap = useMemo(() => {
    const map = {};
    (invoices || []).forEach((inv) => {
      if (inv?._id) map[String(inv._id)] = inv;
    });
    return map;
  }, [invoices]);

  const loadProofs = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await API.get('/portal/links');
      const items = [];
      (res.data || []).forEach((link) => {
        (link.paymentProofs || []).forEach((proof) => {
          items.push({ link, proof });
        });
      });

      items.sort(
        (a, b) => new Date(b.proof.submittedAt || 0) - new Date(a.proof.submittedAt || 0)
      );
      setAllItems(items);

      if (!initializedRef.current) {
        const hasPending = items.some((i) => i.proof.status === 'pending');
        setExpanded(hasPending);
        setActiveTab(hasPending ? 'pending' : 'all');
        initializedRef.current = true;
      }
    } catch (err) {
      if (isManual) {
        showToast(err.response?.data?.message || 'Failed to load payment proofs.', 'error');
      } else {
        console.error('Failed to load payment proofs:', err);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProofs();
  }, []);

  const counts = useMemo(
    () => ({
      pending: allItems.filter((i) => i.proof.status === 'pending').length,
      verified: allItems.filter((i) => i.proof.status === 'verified').length,
      rejected: allItems.filter((i) => i.proof.status === 'rejected').length,
      all: allItems.length,
    }),
    [allItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter(({ link, proof }) => {
      const matchesTab = activeTab === 'all' || proof.status === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;

      const invId = typeof link.invoiceId === 'object' ? link.invoiceId?._id : link.invoiceId;
      const invNumber = invoiceMap[String(invId)]?.invoiceNumber || '';
      return (
        link.clientName?.toLowerCase().includes(q) ||
        proof.utrNumber?.toLowerCase().includes(q) ||
        proof.note?.toLowerCase().includes(q) ||
        invNumber.toLowerCase().includes(q)
      );
    });
  }, [allItems, activeTab, searchQuery, invoiceMap]);

  const applyProofUpdate = (linkId, proofId, updatedProof) => {
    setAllItems((prev) =>
      prev.map((item) =>
        item.link._id === linkId && item.proof._id === proofId
          ? { ...item, proof: { ...item.proof, ...updatedProof } }
          : item
      )
    );
  };

  const handleVerify = async (link, proof) => {
    setBusyId(proof._id);
    try {
      const res = await API.post(`/portal/links/${link._id}/proofs/${proof._id}/verify`, {
        action: 'verify',
      });
      showToast(res.data.message, 'success');
      const updated = res.data?.link?.paymentProofs?.find(
        (p) => String(p._id) === String(proof._id)
      );
      applyProofUpdate(
        link._id,
        proof._id,
        updated || { status: 'verified', verifiedAt: new Date().toISOString(), rejectionReason: '' }
      );
      if (onVerified) onVerified();
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openRejectModal = (link, proof) => {
    setRejectTarget({ link, proof });
    setRejectionReason('');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget || !rejectionReason.trim()) return;
    const { link, proof } = rejectTarget;

    setBusyId(proof._id);
    try {
      const res = await API.post(`/portal/links/${link._id}/proofs/${proof._id}/verify`, {
        action: 'reject',
        rejectionReason: rejectionReason.trim(),
      });
      showToast(res.data.message, 'info');
      const updated = res.data?.link?.paymentProofs?.find(
        (p) => String(p._id) === String(proof._id)
      );
      applyProofUpdate(
        link._id,
        proof._id,
        updated || {
          status: 'rejected',
          verifiedAt: new Date().toISOString(),
          rejectionReason: rejectionReason.trim(),
        }
      );
      setRejectTarget(null);
      setRejectionReason('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Rejection failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const getInvoiceLabel = (link) => {
    const invId = typeof link.invoiceId === 'object' ? link.invoiceId?._id : link.invoiceId;
    return invoiceMap[String(invId)]?.invoiceNumber || '';
  };

  if (loading || allItems.length === 0) return null;

  const hasPending = counts.pending > 0;

  return (
    <div
      className={`rounded-2xl border transition-colors ${
        hasPending
          ? 'bg-blue-50/70 border-blue-200'
          : 'bg-white border-gray-200 shadow-xs'
      }`}
    >
      {/* Panel Header */}
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2.5 text-left"
        >
          {hasPending ? (
            <ShieldCheck size={19} className="text-blue-600 shrink-0" />
          ) : (
            <History size={18} className="text-gray-600 shrink-0" />
          )}
          <div>
            <h3
              className={`text-sm font-extrabold ${
                hasPending ? 'text-blue-950' : 'text-gray-900'
              }`}
            >
              {hasPending
                ? `Pending Client Payment Proofs (${counts.pending})`
                : `Payment Proofs History (${counts.all})`}
            </h3>
            <p className="text-[11px] text-gray-500">
              {counts.verified} verified • {counts.rejected} rejected • {counts.all} total uploaded
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadProofs(true)}
            disabled={refreshing}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors ${
              hasPending
                ? 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50'
                : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            {expanded ? (
              <>
                Hide <ChevronUp size={14} />
              </>
            ) : (
              <>
                View History <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Body */}
      {expanded && (
        <div className="px-5 pb-5 pt-1 space-y-4 border-t border-gray-200/70">
          {/* Tabs & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'verified', label: `Verified (${counts.verified})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
                { id: 'all', label: `All (${counts.all})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client, UTR, INV..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Proof Cards Grid */}
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center bg-white/80 rounded-xl border border-dashed border-gray-200 text-xs text-gray-500">
              {activeTab === 'pending' ? (
                <span>
                  All caught up — no pending proofs to review.{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    View all history ({counts.all})
                  </button>
                </span>
              ) : (
                'No payment proofs match this filter.'
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map(({ link, proof }) => {
                const isBusy = busyId === proof._id;
                const meta = STATUS_META[proof.status] || STATUS_META.pending;
                const StatusIcon = meta.Icon;
                const invoiceLabel = getInvoiceLabel(link);

                return (
                  <div
                    key={proof._id}
                    className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3.5 items-start shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewItem({ link, proof })}
                      className="relative group w-20 h-20 rounded-lg overflow-hidden border border-gray-200 shrink-0"
                      title="Click to inspect full screenshot"
                    >
                      <img
                        src={proof.screenshot}
                        alt="Payment screenshot"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                        <ZoomIn size={16} />
                      </div>
                    </button>

                    <div className="flex-1 min-w-0 space-y-1 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 truncate">{link.clientName}</p>
                          {invoiceLabel && (
                            <p className="text-[11px] font-medium text-blue-600">{invoiceLabel}</p>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0 ${meta.badgeClass}`}
                        >
                          <StatusIcon size={10} /> {meta.label}
                        </span>
                      </div>

                      <p className="font-extrabold text-gray-900 text-sm">
                        {formatINR(proof.amount)}{' '}
                        <span className="text-[11px] font-medium text-gray-500">
                          ({proof.paymentMode})
                        </span>
                      </p>

                      <p className="text-gray-500 font-mono truncate">Ref: {proof.utrNumber}</p>

                      <p className="text-[11px] text-gray-400">
                        Uploaded:{' '}
                        {proof.submittedAt
                          ? new Date(proof.submittedAt).toLocaleString('en-IN')
                          : '--'}
                      </p>

                      {proof.verifiedAt && proof.status !== 'pending' && (
                        <p className="text-[11px] text-gray-500">
                          {proof.status === 'verified' ? 'Verified' : 'Rejected'}:{' '}
                          {new Date(proof.verifiedAt).toLocaleString('en-IN')}
                        </p>
                      )}

                      {proof.note && (
                        <p className="text-gray-500 italic truncate">“{proof.note}”</p>
                      )}

                      {proof.status === 'rejected' && proof.rejectionReason && (
                        <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-100 text-[11px] text-red-700">
                          <strong>Reason:</strong> {proof.rejectionReason}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        {proof.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleVerify(link, proof)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] disabled:opacity-60"
                            >
                              {isBusy ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={12} />
                              )}
                              Verify & Credit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openRejectModal(link, proof)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[11px]"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </>
                        )}

                        {link.portalUrl && (
                          <a
                            href={link.portalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 font-semibold text-[11px]"
                          >
                            Portal <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Screenshot Lightbox with Proof Metadata */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
            onClick={() => setPreviewItem(null)}
          >
            <X size={20} />
          </button>

          <div
            className="max-w-3xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewItem.proof.screenshot}
              alt="Full payment screenshot"
              className="max-h-[75vh] max-w-full rounded-xl shadow-2xl bg-white"
            />
            <div className="bg-white/95 text-gray-800 rounded-xl px-4 py-2.5 text-xs flex flex-wrap items-center justify-center gap-x-4 gap-y-1 shadow-lg">
              <span className="font-bold">{previewItem.link.clientName}</span>
              <span className="font-extrabold text-emerald-700">
                {formatINR(previewItem.proof.amount)} ({previewItem.proof.paymentMode})
              </span>
              <span className="font-mono">UTR: {previewItem.proof.utrNumber}</span>
              <span className="uppercase font-bold text-gray-600">
                Status: {previewItem.proof.status}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Inline Rejection Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">Reject Payment Proof</h3>
              <button type="button" onClick={() => setRejectTarget(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-0.5">
              <p>
                <strong>Client:</strong> {rejectTarget.link.clientName}
              </p>
              <p>
                <strong>Amount:</strong> {formatINR(rejectTarget.proof.amount)} (Ref:{' '}
                <span className="font-mono">{rejectTarget.proof.utrNumber}</span>)
              </p>
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Reason (sent to client so they can re-upload) *
                </label>
                <textarea
                  rows="3"
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. UTR not found in bank statement, or screenshot amount mismatch"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === rejectTarget.proof._id}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl disabled:opacity-60"
                >
                  {busyId === rejectTarget.proof._id && (
                    <Loader2 size={13} className="animate-spin" />
                  )}
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortalProofsPanel;