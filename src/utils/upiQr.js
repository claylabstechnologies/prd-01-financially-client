import QRCode from 'qrcode';

export const buildUpiUri = ({ upiId, payeeName, amount, note }) => {
  if (!upiId) return '';
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: (payeeName || 'Financialy Agency').trim(),
    am: Number(amount || 0).toFixed(2),
    cu: 'INR',
    tn: (note || 'Invoice Payment').trim(),
  });
  return `upi://pay?${params.toString()}`;
};

export const generateUpiQrDataUrl = async ({ upiId, payeeName, amount, note }) => {
  const uri = buildUpiUri({ upiId, payeeName, amount, note });
  if (!uri) return null;

  try {
    return await QRCode.toDataURL(uri, {
      width: 240,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  } catch (error) {
    console.error('UPI QR generation error:', error);
    return null;
  }
};