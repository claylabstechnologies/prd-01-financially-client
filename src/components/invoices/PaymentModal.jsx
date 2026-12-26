import { useState, useEffect } from 'react';
import { X, UploadCloud, CheckCircle2, QrCode, Image as ImageIcon, Trash2 } from 'lucide-react';
import { generateUpiQrDataUrl } from '../../utils/upiQr';

const PaymentModal = ({ invoice, companySettings, onClose, onSubmit }) => {
  const pending = Number(invoice?.pending || 0);
  const [amount, setAmount] = useState(pending);
  const [mode, setMode] = useState('UPI');
  const [note, setNote] = useState('');
  const [proofImage, setProofImage] = useState('');
  const [fileError, setFileError] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Generate live UPI QR whenever amount or settings change
  useEffect(() => {
    let active = true;
    const loadQr = async () => {
      if (!companySettings?.upiId || !amount || Number(amount) <= 0) {
        setQrUrl('');
        return;
      }
      const dataUrl = await generateUpiQrDataUrl({
        upiId: companySettings.upiId,
        payeeName: companySettings.companyName,
        amount: Number(amount),
        note: `Inv ${invoice?.invoiceNumber || ''} - ${invoice?.clientName || ''}`,
      });
      if (active) setQrUrl(dataUrl || '');
    };
    loadQr();
    return () => {
      active = false;
    };
  }, [amount, companySettings, invoice]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setFileError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileError('Please upload a valid image (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError('Image size must be under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setProofImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofImage) {
      setFileError('Payment proof screenshot is mandatory.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        amount: Number(amount),
        mode,
        proofImage,
        note,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-lg w-full overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Record Payment</h3>
            <p className="text-xs text-gray-500">
              {invoice?.invoiceNumber || 'Invoice'} • {invoice?.clientName}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Amount Input + Quick-Fill Chips */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-700">Payment Amount (₹)</label>
              <span className="text-xs text-gray-500">
                Pending: <strong className="text-red-600">₹{pending.toLocaleString('en-IN')}</strong>
              </span>
            </div>
            <input
              type="number"
              min="1"
              max={pending}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2 mt-2">
              {[
                { label: '25%', val: Math.round(pending * 0.25) },
                { label: '50%', val: Math.round(pending * 0.5) },
                { label: 'Full Balance', val: pending },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setAmount(chip.val)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Payment Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {['UPI', 'Bank Transfer', 'Cash'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                    mode === m
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Live Scannable UPI QR Code */}
          {mode === 'UPI' && qrUrl && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
              <img
                src={qrUrl}
                alt="UPI Payment QR Code"
                className="w-24 h-24 rounded-lg border border-gray-200 bg-white p-1 shrink-0"
              />
              <div className="text-xs space-y-1">
                <p className="font-bold text-gray-900 flex items-center gap-1.5">
                  <QrCode size={14} className="text-blue-600" /> Scan & Pay via UPI
                </p>
                <p className="text-gray-500">
                  UPI ID: <strong className="text-gray-800">{companySettings.upiId}</strong>
                </p>
                <p className="text-gray-500">
                  Amount pre-filled: <strong className="text-emerald-700">₹{Number(amount).toLocaleString('en-IN')}</strong>
                </p>
              </div>
            </div>
          )}

          {/* Mandatory Payment Proof Screenshot Upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Payment Proof Screenshot <span className="text-red-500">*</span>
            </label>

            {!proofImage ? (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50/70 hover:bg-blue-50/40 hover:border-blue-400 transition-colors">
                <UploadCloud size={24} className="text-gray-400 mb-1.5" />
                <span className="text-xs font-semibold text-gray-700">Click to upload UPI / Bank receipt</span>
                <span className="text-[11px] text-gray-400 mt-0.5">PNG, JPG or WEBP (Max 2MB)</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            ) : (
              <div className="relative rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 flex items-center gap-3">
                <img
                  src={proofImage}
                  alt="Payment Proof Preview"
                  className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <ImageIcon size={13} /> Proof Attached
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">Ready for verification & audit</p>
                </div>
                <button
                  type="button"
                  onClick={() => setProofImage('')}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  title="Remove Screenshot"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}

            {fileError && <p className="text-xs text-red-600 font-medium mt-1.5">{fileError}</p>}
          </div>

          {/* Optional Reference / UTR Note */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              UTR / Transaction Reference (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. UTR 432198765432"
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !proofImage}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={16} />
            {submitting ? 'Saving Payment...' : 'Verify & Record Payment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;