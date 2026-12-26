import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Upload,
  QrCode,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  MessageSquare,
  FileText,
  Receipt,
  Printer,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import API from '../services/api';
import { generateUpiQrDataUrl } from '../utils/upiQr';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

const ClientPortalPage = () => {
  const { token } = useParams();
  const fileInputRef = useRef(null);

  const [portal, setPortal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Quotation approval / change request state
  const [signerName, setSignerName] = useState('');
  const [approvalNote, setApprovalNote] = useState('');
  const [approving, setApproving] = useState(false);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [sendingRevision, setSendingRevision] = useState(false);

  // Mandatory Payment Proof upload state
  const [payAmount, setPayAmount] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [payNote, setPayNote] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  // Inline feedback banner
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchPortal = async () => {
    try {
      const res = await API.get(`/portal/public/${token}`);
      setPortal(res.data);
      setSignerName((prev) => prev || res.data.clientName || '');
      if (res.data.invoice?.pending > 0) {
        setPayAmount(String(res.data.invoice.pending));
      }
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'This portal link is invalid, expired, or revoked.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortal();
  }, [token]);

  // Generate live pre-filled UPI QR when Invoice balance is due
  useEffect(() => {
    let active = true;
    const loadQr = async () => {
      const inv = portal?.invoice;
      const upiId = portal?.companySettings?.upiId;
      const amount = Number(payAmount || inv?.pending || 0);
      if (!inv || !upiId || Number(inv.pending || 0) <= 0 || amount <= 0) {
        setQrUrl('');
        return;
      }
      const dataUrl = await generateUpiQrDataUrl({
        upiId,
        payeeName: portal.companySettings?.companyName || 'Agency',
        amount,
        note: `Invoice ${inv.invoiceNumber || ''} - ${portal.clientName || ''}`,
      });
      if (active) setQrUrl(dataUrl || '');
    };
    loadQr();
    return () => {
      active = false;
    };
  }, [portal?.invoice, portal?.companySettings?.upiId, portal?.companySettings?.companyName, portal?.clientName, payAmount]);

  const handleApprove = async (e) => {
    e.preventDefault();
    setApproving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await API.post(`/portal/public/${token}/approve`, {
        approvedByName: signerName,
        approvalNote,
      });
      setFeedback({ type: 'success', text: res.data.message || 'Quotation approved!' });
      await fetchPortal();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not approve quotation.',
      });
    } finally {
      setApproving(false);
    }
  };

  const handleRequestChanges = async (e) => {
    e.preventDefault();
    if (!revisionNote.trim()) return;
    setSendingRevision(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await API.post(`/portal/public/${token}/request-changes`, {
        revisionNote,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setShowRevisionForm(false);
      setRevisionNote('');
      await fetchPortal();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to send feedback.',
      });
    } finally {
      setSendingRevision(false);
    }
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setFeedback({ type: 'error', text: 'Upload a PNG, JPG, or WebP screenshot.' });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFeedback({ type: 'error', text: 'Image must be smaller than 3 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setScreenshot(reader.result);
      setScreenshotName(file.name);
      setFeedback({ type: '', text: '' });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!screenshot) {
      setFeedback({
        type: 'error',
        text: 'Payment screenshot proof is mandatory before submitting.',
      });
      return;
    }
    setSubmittingProof(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await API.post(`/portal/public/${token}/submit-proof`, {
        amount: Number(payAmount),
        utrNumber,
        paymentMode,
        screenshot,
        note: payNote,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setUtrNumber('');
      setPayNote('');
      setScreenshot('');
      setScreenshotName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchPortal();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit payment proof.',
      });
    } finally {
      setSubmittingProof(false);
    }
  };

  const copyUpi = () => {
    if (!portal?.companySettings?.upiId) return;
    navigator.clipboard.writeText(portal.companySettings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
          <Loader2 size={18} className="animate-spin text-blue-600" />
          Loading client portal...
        </div>
      </div>
    );
  }

  if (errorMsg || !portal) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white max-w-md w-full rounded-2xl border border-gray-200 p-8 text-center shadow-sm">
          <AlertCircle size={36} className="mx-auto text-red-500 mb-3" />
          <h1 className="text-lg font-bold text-gray-900">Link Unavailable</h1>
          <p className="text-sm text-gray-500 mt-1">{errorMsg}</p>
        </div>
      </div>
    );
  }

  const company = portal.companySettings || {};
  const invoice = portal.invoice;
  const quote = portal.quotation;
  const activeDoc = invoice || quote;
  const isInvoiceView = Boolean(invoice);
  const isPaid = isInvoiceView && Number(invoice.pending || 0) <= 0;

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 print:bg-white print:p-0">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-700 shadow-xs">
            <ShieldCheck size={14} className="text-emerald-600" />
            Secure Client Portal • {company.companyName}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>

        {/* Inline Feedback Alert */}
        {feedback.text && (
          <div
            className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <AlertCircle size={16} className="shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* LEFT 2 COLS: INTERACTIVE DOCUMENT CARD */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Branded Top Banner */}
            <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
            <div className="p-6 sm:p-8 space-y-6">
              {/* Header */}
              <div className="flex flex-wrap justify-between items-start gap-4 border-b pb-5">
                <div className="flex items-center gap-3.5">
                  {company.logo && (
                    <img
                      src={company.logo}
                      alt={company.companyName}
                      className="w-12 h-12 object-contain rounded-lg border border-gray-100 p-0.5"
                    />
                  )}
                  <div>
                    <h1 className="text-xl font-extrabold text-gray-900">
                      {company.companyName}
                    </h1>
                    {company.address && (
                      <p className="text-xs text-gray-500 max-w-xs">{company.address}</p>
                    )}
                    {company.gstin && (
                      <p className="text-xs font-medium text-gray-600 mt-0.5">
                        GSTIN: {company.gstin}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 text-blue-600 font-extrabold text-lg tracking-wide">
                    {isInvoiceView ? <Receipt size={18} /> : <FileText size={18} />}
                    {isInvoiceView ? 'INVOICE' : 'QUOTATION'}
                  </div>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">
                    {isInvoiceView ? `#${invoice.invoiceNumber}` : quote?.selectedTier || 'Proposal'}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isPaid
                        ? 'bg-emerald-100 text-emerald-700'
                        : portal.status === 'revision_requested'
                        ? 'bg-amber-100 text-amber-700'
                        : isInvoiceView
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {isPaid
                      ? 'Paid in Full'
                      : portal.status === 'revision_requested'
                      ? 'Revision Requested'
                      : isInvoiceView
                      ? invoice.status
                      : 'Awaiting Approval'}
                  </span>
                </div>
              </div>

              {/* Client & Meta */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200/70">
                <div>
                  <p className="text-[11px] uppercase font-bold text-gray-400">
                    {isInvoiceView ? 'Bill To' : 'Prepared For'}
                  </p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">{portal.clientName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase font-bold text-gray-400">
                    {isInvoiceView ? 'Due Date' : 'Estimated Timeline'}
                  </p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">
                    {isInvoiceView
                      ? invoice.dueDate
                        ? new Date(invoice.dueDate).toLocaleDateString('en-IN')
                        : '--'
                      : quote?.timeline || '--'}
                  </p>
                </div>
              </div>

              {/* Scope & Tech Stack (Quotation) */}
              {!isInvoiceView && quote?.projectScope && (
                <div className="text-xs text-gray-700 bg-gray-50 p-4 rounded-xl leading-relaxed border border-gray-100">
                  <p className="font-bold uppercase text-[10px] text-gray-400 mb-1">
                    Project Scope
                  </p>
                  {quote.projectScope}
                </div>
              )}

              {!isInvoiceView && quote?.techStack?.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase font-bold text-gray-400 mb-2">Tech Stack</p>
                  <div className="flex flex-wrap gap-1.5">
                    {quote.techStack.map((t, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Line Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-900 text-white text-xs uppercase">
                      <th className="py-2.5 px-3 rounded-l-lg">
                        {isInvoiceView ? 'Description' : 'Deliverable'}
                      </th>
                      <th className="py-2.5 px-3 text-right rounded-r-lg">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(activeDoc?.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 pr-4">
                          <p className="font-semibold text-gray-900">{item.title || 'Service'}</p>
                          {item.description && (
                            <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-gray-900 whitespace-nowrap">
                          {formatINR(item.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Breakdown */}
              <div className="border-t pt-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatINR(activeDoc?.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST ({activeDoc?.gstRate || 0}%)</span>
                  <span>{formatINR(activeDoc?.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-gray-900 pt-2 border-t">
                  <span>Total Amount</span>
                  <span>{formatINR(activeDoc?.totalAmount)}</span>
                </div>
                {isInvoiceView && (
                  <>
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Amount Paid</span>
                      <span>- {formatINR(invoice.paid)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-extrabold pt-2 border-t">
                      <span>Balance Due</span>
                      <span className={invoice.pending > 0 ? 'text-red-600' : 'text-emerald-600'}>
                        {formatINR(invoice.pending)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Milestones (Quotation) */}
              {!isInvoiceView && quote?.milestones?.length > 0 && (
                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                  <p className="text-[11px] font-bold uppercase text-blue-800 mb-2">
                    Payment Schedule
                  </p>
                  <div className="space-y-1 text-xs">
                    {quote.milestones.map((m, i) => (
                      <div key={i} className="flex justify-between text-gray-700">
                        <span>
                          {m.stage} ({m.percentage}%)
                        </span>
                        <span className="font-bold">{formatINR(m.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Terms / Notes */}
              {isInvoiceView && invoice.notes && (
                <p className="text-xs text-gray-500 border-t pt-3">
                  <strong>Note:</strong> {invoice.notes}
                </p>
              )}
              {!isInvoiceView && quote?.terms?.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-[11px] font-bold uppercase text-gray-500 mb-1.5">
                    Terms & Assumptions
                  </p>
                  <ul className="list-disc list-inside text-xs text-gray-500 space-y-1">
                    {quote.terms.map((term, i) => (
                      <li key={i}>{term}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT ACTION PANEL: APPROVE / PAY / PROOFS */}
          <div className="space-y-4 print:hidden">
            {/* CASE A: QUOTATION AWAITING APPROVAL */}
            {!isInvoiceView && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Approve Proposal</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Approving generates your invoice immediately so you can proceed with payment.
                  </p>
                </div>

                <form onSubmit={handleApprove} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Approved By (Your Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Optional Note / PO Number
                    </label>
                    <textarea
                      rows="2"
                      value={approvalNote}
                      onChange={(e) => setApprovalNote(e.target.value)}
                      placeholder="e.g. Approved as discussed, start next Monday"
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={approving}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-60"
                  >
                    {approving ? (
                      <>
                        <Loader2 size={15} className="animate-spin" /> Approving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} /> Approve & Generate Invoice
                      </>
                    )}
                  </button>
                </form>

                <div className="pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowRevisionForm((prev) => !prev)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare size={14} /> Request Changes
                  </button>

                  {showRevisionForm && (
                    <form onSubmit={handleRequestChanges} className="mt-3 space-y-2">
                      <textarea
                        rows="3"
                        required
                        value={revisionNote}
                        onChange={(e) => setRevisionNote(e.target.value)}
                        placeholder="Mention scope, timeline, or pricing changes..."
                        className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl"
                      />
                      <button
                        type="submit"
                        disabled={sendingRevision}
                        className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl disabled:opacity-60"
                      >
                        {sendingRevision ? 'Sending...' : 'Send Revision Request'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* CASE B: INVOICE PAID IN FULL */}
            {isPaid && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
                <CheckCircle2 size={36} className="mx-auto text-emerald-600" />
                <h2 className="text-base font-extrabold text-emerald-900">Invoice Paid in Full</h2>
                <p className="text-xs text-emerald-700">
                  Thank you! All payments have been verified and recorded.
                </p>
              </div>
            )}

            {/* CASE C: INVOICE DUE -> UPI QR + MANDATORY SCREENSHOT UPLOAD */}
            {isInvoiceView && !isPaid && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                    <QrCode size={17} className="text-blue-600" /> Pay & Upload Proof
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Balance Due:{' '}
                    <strong className="text-red-600">{formatINR(invoice.pending)}</strong>
                  </p>
                </div>

                {/* Quick Amount Selector + Live UPI QR */}
                {company.upiId && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-center">
                    <div className="flex justify-center gap-2 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setPayAmount(String(invoice.pending))}
                        className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-blue-400 text-gray-700"
                      >
                        Full ({formatINR(invoice.pending)})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPayAmount(String(Math.round(Number(invoice.pending) / 2)))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-blue-400 text-gray-700"
                      >
                        50% ({formatINR(Math.round(Number(invoice.pending) / 2))})
                      </button>
                    </div>

                    {qrUrl && (
                      <img
                        src={qrUrl}
                        alt="UPI Payment QR"
                        className="w-40 h-40 mx-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-xs"
                      />
                    )}

                    <div className="flex items-center justify-center gap-1.5 text-xs">
                      <span className="font-semibold text-gray-700 truncate max-w-[170px]">
                        {company.upiId}
                      </span>
                      <button
                        type="button"
                        onClick={copyUpi}
                        className="p-1 rounded bg-white border border-gray-200 text-gray-600 hover:text-blue-600"
                        title="Copy UPI ID"
                      >
                        {copiedUpi ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                )}

                {/* Mandatory Screenshot Proof Form */}
                <form onSubmit={handleSubmitProof} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Amount Paid (₹) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={invoice.pending}
                      required
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Mode</label>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs font-semibold border border-gray-200 rounded-xl bg-white"
                      >
                        <option value="UPI">UPI</option>
                        <option value="NEFT/IMPS">NEFT/IMPS</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        UTR / Ref No. *
                      </label>
                      <input
                        type="text"
                        required
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="e.g. 432198..."
                        className="w-full px-2.5 py-2 text-xs border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Mandatory Screenshot Upload */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Payment Screenshot Proof * (Required)
                    </label>
                    <label className="block cursor-pointer border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl p-3 text-center transition-colors bg-gray-50/70">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFilePick}
                        className="hidden"
                      />
                      {screenshot ? (
                        <div className="space-y-1.5">
                          <img
                            src={screenshot}
                            alt="Proof preview"
                            className="max-h-28 mx-auto rounded-lg border border-gray-200 object-contain"
                          />
                          <p className="text-[11px] font-semibold text-emerald-700 truncate">
                            {screenshotName} (click to replace)
                          </p>
                        </div>
                      ) : (
                        <div className="py-2 text-gray-500 space-y-1">
                          <Upload size={20} className="mx-auto text-blue-600" />
                          <p className="text-xs font-semibold">Click to upload screenshot</p>
                          <p className="text-[10px] text-gray-400">PNG, JPG or WebP (max 3 MB)</p>
                        </div>
                      )}
                    </label>
                  </div>

                  <input
                    type="text"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder="Optional note (e.g. Paid via GPay)"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl"
                  />

                  <button
                    type="submit"
                    disabled={submittingProof}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    {submittingProof ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        <Upload size={14} /> Submit Payment Proof
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* SUBMITTED PAYMENT PROOF HISTORY */}
            {portal.paymentProofs?.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Submitted Payment Proofs ({portal.paymentProofs.length})
                </h3>
                <div className="space-y-2.5">
                  {portal.paymentProofs.map((p) => (
                    <div
                      key={p._id}
                      className="p-3 rounded-xl border border-gray-100 bg-gray-50 text-xs space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">{formatINR(p.amount)}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.status === 'verified'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {p.status === 'verified' ? (
                            <CheckCircle2 size={10} />
                          ) : p.status === 'rejected' ? (
                            <XCircle size={10} />
                          ) : (
                            <Clock size={10} />
                          )}
                          {p.status}
                        </span>
                      </div>
                      <p className="text-gray-500">
                        {p.paymentMode} • Ref: <span className="font-mono">{p.utrNumber}</span>
                      </p>
                      {p.status === 'rejected' && p.rejectionReason && (
                        <p className="text-red-600 text-[11px]">{p.rejectionReason}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientPortalPage;