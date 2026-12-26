import { useState } from 'react';
import { Link2, Copy, Check, ExternalLink, Send, X, Loader2 } from 'lucide-react';
import API from '../../services/api';
import { useToast } from '../../context/ToastContext';

const SharePortalButton = ({
  docType, // 'quotation' | 'invoice'
  docId,
  clientEmail = '',
  companySettings = {},
  className = '',
}) => {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [linkData, setLinkData] = useState(null);
  const [portalUrl, setPortalUrl] = useState('');
  const [emailInput, setEmailInput] = useState(clientEmail);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleOpen = async () => {
    if (!docId) {
      showToast(`Save this ${docType} first to generate a shareable portal link.`, 'info');
      return;
    }
    setOpen(true);
    setLoading(true);
    try {
      const res = await API.post('/portal/generate', {
        docType,
        docId,
        clientEmail,
        companySettings,
      });
      setLinkData(res.data.link);
      setPortalUrl(res.data.portalUrl);
      setEmailInput(clientEmail || res.data.link.clientEmail || '');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate portal link.', 'error');
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(portalUrl);
    setCopied(true);
    showToast('Client portal link copied!', 'success');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleEmail = async (e) => {
    e.preventDefault();
    if (!linkData?._id || !emailInput.trim()) return;
    setSending(true);
    try {
      const res = await API.post(`/portal/links/${linkData._id}/send-email`, {
        recipientEmail: emailInput.trim(),
      });
      showToast(res.data.message, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to email link.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors ${className}`}
      >
        <Link2 size={14} /> Share Portal
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900">
                Interactive Client Portal Link
              </h3>
              <button type="button" onClick={() => setOpen(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {loading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-gray-500">
                <Loader2 size={16} className="animate-spin text-blue-600" /> Generating secure link...
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-500">
                  {docType === 'quotation'
                    ? 'Client can review, request edits, or 1-click approve to auto-create an invoice.'
                    : 'Client can scan the pre-filled UPI QR and upload mandatory payment screenshot proof.'}
                </p>

                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="text"
                    readOnly
                    value={portalUrl}
                    className="flex-1 bg-transparent text-xs text-gray-700 focus:outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700"
                    title="Copy link"
                  >
                    {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  </button>
                  <a
                    href={portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-blue-600"
                    title="Open portal"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>

                <form onSubmit={handleEmail} className="space-y-2 pt-2 border-t border-gray-100">
                  <label className="block text-xs font-semibold text-gray-700">
                    Send Link Directly to Client
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="client@company.com"
                      className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl"
                    />
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl disabled:opacity-60"
                    >
                      {sending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                      <span>Send</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SharePortalButton;