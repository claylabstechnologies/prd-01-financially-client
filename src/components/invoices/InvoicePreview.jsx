import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Send, Download, Save, QrCode, Palette } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import TemplateStoreModal from '../common/TemplateStoreModal';
import CanvasLivePreview from '../common/CanvasLivePreview';
import SharePortalButton from '../common/SharePortalButton';
import { generateUpiQrDataUrl } from '../../utils/upiQr';
import { renderCanvasToJsPDF } from '../../utils/canvasPdfRenderer';

const hexToRgb = (hex = '#2563eb') => {
  const clean = (hex || '#2563eb').replace('#', '');
  const fullHex =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(fullHex, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const InvoicePreview = ({
  data = {},
  companySettings,
  onSave,
  onSendEmail,
  isSaving,
  isSending,
  isEditing,
}) => {
  const [qrUrl, setQrUrl] = useState('');
  const [storeOpen, setStoreOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState({
    slug: 'classic-blue',
    name: 'Classic Royal Blue',
    accentColor: '#2563eb',
    layoutStyle: 'classic',
    canvasMode: false,
    elements: [],
    designConfig: {
      headerVariant: 'split',
      secondaryColor: '#f8fafc',
      fontFamily: 'helvetica',
      tableTheme: 'striped',
      showLogo: true,
      showGstin: true,
      showQrOrMilestones: true,
      footerText: '',
    },
  });

  const isDataEmpty = !data.clientName || !data.totalAmount;
  const isCanvasTheme = Boolean(activeTheme.canvasMode && activeTheme.elements?.length > 0);
  const accentColor = activeTheme.accentColor || '#2563eb';
  const themeRgb = hexToRgb(accentColor);

  // Extract Studio Design Config with safe defaults
  const cfg = activeTheme.designConfig || {};
  const headerVariant =
    cfg.headerVariant || (activeTheme.layoutStyle === 'executive' ? 'banner' : 'split');
  const secondaryColor = cfg.secondaryColor || '#f8fafc';
  const secondaryRgb = hexToRgb(secondaryColor);
  const pdfFont = cfg.fontFamily || 'helvetica';
  const tableTheme =
    cfg.tableTheme || (activeTheme.layoutStyle === 'minimal' ? 'plain' : 'striped');
  const showLogo = cfg.showLogo !== false;
  const showGstin = cfg.showGstin !== false;
  const showQrBlock = cfg.showQrOrMilestones !== false;
  const footerText = cfg.footerText || '';

  const isBanner = headerVariant === 'banner';
  const isStripe = headerVariant === 'stripe';
  const isCentered = headerVariant === 'centered';

  const fontClass =
    pdfFont === 'times' ? 'font-serif' : pdfFont === 'courier' ? 'font-mono' : 'font-sans';

  // Generate live UPI QR for the Preview Card
  useEffect(() => {
    let active = true;
    const loadQr = async () => {
      if (!companySettings?.upiId || Number(data.pending || 0) <= 0) {
        setQrUrl('');
        return;
      }
      const dataUrl = await generateUpiQrDataUrl({
        upiId: companySettings.upiId,
        payeeName: companySettings.companyName,
        amount: Number(data.pending),
        note: `Invoice ${data.invoiceNumber || ''} - ${data.clientName || ''}`,
      });
      if (active) setQrUrl(dataUrl || '');
    };
    loadQr();
    return () => {
      active = false;
    };
  }, [
    companySettings?.upiId,
    companySettings?.companyName,
    data.pending,
    data.invoiceNumber,
    data.clientName,
  ]);

  const buildPDFDocument = async () => {
    const doc = new jsPDF('p', 'mm', 'a4');

    // Freeform Figma-Style Vector Template Rendering
    if (isCanvasTheme) {
      const qrDataUrl =
        qrUrl ||
        (companySettings?.upiId && Number(data.pending || 0) > 0
          ? await generateUpiQrDataUrl({
              upiId: companySettings.upiId,
              payeeName: companySettings.companyName,
              amount: Number(data.pending),
              note: `Invoice ${data.invoiceNumber || ''} - ${data.clientName || ''}`,
            })
          : '');
      renderCanvasToJsPDF(doc, activeTheme, data, companySettings, qrDataUrl, 'invoice');
      return doc;
    }

    const pageWidth = doc.internal.pageSize.getWidth();
    let y = isBanner ? 18 : 16;

    // Top Accent Strip / Banner / Left Stripe
    doc.setFillColor(...themeRgb);
    if (isBanner) {
      doc.rect(0, 0, pageWidth, 42, 'F');
    } else if (isStripe) {
      doc.rect(0, 0, pageWidth, 3, 'F');
      doc.rect(14, 12, 2.5, 24, 'F');
    } else {
      doc.rect(0, 0, pageWidth, 3, 'F');
    }

    // 1. Logo & Company Header
    if (isCentered) {
      const centerX = pageWidth / 2;
      if (showLogo && companySettings?.logo) {
        try {
          doc.addImage(companySettings.logo, 'PNG', centerX - 8, 10, 16, 16);
          y = 31;
        } catch (e) {
          console.warn('Logo skipped in PDF:', e);
        }
      }
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(16);
      doc.setTextColor(17, 24, 39);
      doc.text(companySettings?.companyName || 'Financialy Agency', centerX, y, { align: 'center' });

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      if (companySettings?.address) {
        y += 4.5;
        doc.text(companySettings.address, centerX, y, { align: 'center' });
      }
      if (showGstin && companySettings?.gstin) {
        y += 4.5;
        doc.text(`GSTIN: ${companySettings.gstin}`, centerX, y, { align: 'center' });
      }
      y += 6;
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(13);
      doc.setTextColor(...themeRgb);
      doc.text(`INVOICE #${data.invoiceNumber || 'INV-001'}`, centerX, y, { align: 'center' });
      y += 6;
    } else {
      let textStartX = isStripe ? 20 : 14;
      if (showLogo && companySettings?.logo) {
        try {
          doc.addImage(companySettings.logo, 'PNG', textStartX, isBanner ? 11 : 12, 18, 18);
          textStartX += 22;
        } catch (e) {
          console.warn('Logo skipped in PDF:', e);
        }
      }

      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(16);
      doc.setTextColor(isBanner ? 255 : 17, isBanner ? 255 : 24, isBanner ? 255 : 39);
      doc.text(companySettings?.companyName || 'Financialy Agency', textStartX, y);

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(isBanner ? 226 : 107, isBanner ? 232 : 114, isBanner ? 240 : 128);
      if (companySettings?.address) {
        y += 5;
        doc.text(companySettings.address, textStartX, y, { maxWidth: 95 });
      }
      if (showGstin && companySettings?.gstin) {
        y += 5;
        doc.text(`GSTIN: ${companySettings.gstin}`, textStartX, y);
      }

      // Right-side Invoice Title & Number
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(16);
      if (isBanner) {
        doc.setTextColor(255, 255, 255);
      } else {
        doc.setTextColor(...themeRgb);
      }
      doc.text('INVOICE', pageWidth - 14, isBanner ? 18 : 16, { align: 'right' });

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(isBanner ? 226 : 107, isBanner ? 232 : 114, isBanner ? 240 : 128);
      doc.text(`#${data.invoiceNumber || 'INV-001'}`, pageWidth - 14, isBanner ? 24 : 22, {
        align: 'right',
      });
      if (companySettings?.email) {
        doc.text(companySettings.email, pageWidth - 14, isBanner ? 29 : 27, { align: 'right' });
      }
      if (companySettings?.phone) {
        doc.text(companySettings.phone, pageWidth - 14, isBanner ? 34 : 32, { align: 'right' });
      }

      y = isBanner ? 48 : Math.max(y + 10, 38);
      if (!isBanner) {
        doc.setDrawColor(229, 231, 235);
        doc.line(14, y, pageWidth - 14, y);
        y += 6;
      }
    }

    // 3. Tinted Bill To & Due Date Strip
    doc.setFillColor(...secondaryRgb);
    doc.roundedRect(14, y, pageWidth - 28, 18, 2, 2, 'F');

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text('BILL TO', 18, y + 6);
    doc.text('DUE DATE', pageWidth - 18, y + 6, { align: 'right' });

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    doc.text(data.clientName || 'Client', 18, y + 13);

    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(10);
    const formattedDue = data.dueDate ? new Date(data.dueDate).toLocaleDateString('en-IN') : '--';
    doc.text(formattedDue, pageWidth - 18, y + 13, { align: 'right' });
    y += 24;

    // 4. Line Items Table
    const tableRows = (data.items || []).map((item) => [
      item.description ? `${item.title}\n${item.description}` : item.title || 'Service',
      `Rs. ${Number(item.price || 0).toLocaleString('en-IN')}`,
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Description', 'Amount']],
      body: tableRows,
      theme: tableTheme,
      headStyles:
        tableTheme === 'plain'
          ? {
              fillColor: [248, 250, 252],
              textColor: themeRgb,
              fontSize: 9,
              fontStyle: 'bold',
              font: pdfFont,
            }
          : {
              fillColor: themeRgb,
              textColor: 255,
              fontSize: 9,
              font: pdfFont,
            },
      bodyStyles: { fontSize: 9, textColor: [31, 41, 55], font: pdfFont },
      columnStyles: { 1: { halign: 'right', cellWidth: 40 } },
      margin: { left: 14, right: 14 },
    });

    y = doc.lastAutoTable.finalY + 8;

    // 5. Totals & Balance Summary
    const rightCol = pageWidth - 14;
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(75, 85, 99);
    doc.text(
      `Subtotal:  Rs. ${Number(data.subtotal || 0).toLocaleString('en-IN')}`,
      rightCol,
      y,
      { align: 'right' }
    );
    y += 6;
    doc.text(
      `GST (${data.gstRate || 0}%):  Rs. ${Number(data.gstAmount || 0).toLocaleString('en-IN')}`,
      rightCol,
      y,
      { align: 'right' }
    );
    y += 7;

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(12);
    doc.setTextColor(17, 24, 39);
    doc.text(
      `Total Amount:  Rs. ${Number(data.totalAmount || 0).toLocaleString('en-IN')}`,
      rightCol,
      y,
      { align: 'right' }
    );
    y += 6;

    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(22, 163, 74);
    doc.text(`Paid:  Rs. ${Number(data.paid || 0).toLocaleString('en-IN')}`, rightCol, y, {
      align: 'right',
    });
    y += 6;

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(12);
    doc.setTextColor(
      data.pending > 0 ? 220 : 22,
      data.pending > 0 ? 38 : 163,
      data.pending > 0 ? 38 : 74
    );
    doc.text(
      `Balance Due:  Rs. ${Number(data.pending || 0).toLocaleString('en-IN')}`,
      rightCol,
      y,
      { align: 'right' }
    );
    y += 12;

    // 6. Scannable UPI QR Code & Payment Details
    if (showQrBlock && companySettings?.upiId && Number(data.pending || 0) > 0) {
      const qrDataUrl =
        qrUrl ||
        (await generateUpiQrDataUrl({
          upiId: companySettings.upiId,
          payeeName: companySettings.companyName,
          amount: Number(data.pending),
          note: `Invoice ${data.invoiceNumber || ''} - ${data.clientName || ''}`,
        }));

      if (qrDataUrl) {
        doc.setFont(pdfFont, 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text('Scan to Pay via UPI', 14, y);
        doc.addImage(qrDataUrl, 'PNG', 14, y + 3, 28, 28);

        doc.setFont(pdfFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(75, 85, 99);
        doc.text(`UPI ID: ${companySettings.upiId}`, 46, y + 13);
        doc.text(`Amount Due: Rs. ${Number(data.pending).toLocaleString('en-IN')}`, 46, y + 19);
        y += 36;
      }
    } else if (companySettings?.upiId) {
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      doc.text(`UPI Payment ID: ${companySettings.upiId}`, 14, y);
      y += 6;
    }

    // 7. Notes & Custom Studio Footer
    if (data.notes) {
      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      const noteLines = doc.splitTextToSize(`Note: ${data.notes}`, pageWidth - 28);
      doc.text(noteLines, 14, y);
      y += noteLines.length * 4 + 4;
    }

    if (footerText) {
      doc.setFont(pdfFont, 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      doc.text(footerText, pageWidth / 2, Math.min(y + 6, 284), { align: 'center' });
    }

    return doc;
  };

  const handleDownloadPDF = async () => {
    const doc = await buildPDFDocument();
    doc.save(
      `Invoice_${(data.invoiceNumber || data.clientName || 'Client').replace(/\s+/g, '_')}.pdf`
    );
  };

  const handleEmailPDF = async () => {
    const doc = await buildPDFDocument();
    const pdfBase64 = doc.output('datauristring');
    onSendEmail(data, pdfBase64);
  };

  return (
    <Card className="h-full flex flex-col justify-between bg-gray-50 border-dashed border-2">
      <div>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4 border-b pb-2">
          <h2 className="text-xl font-semibold text-gray-800">Invoice Preview (Client View)</h2>
          <div className="flex flex-wrap items-center gap-2">
            {data._id && (
              <SharePortalButton
                docType="invoice"
                docId={data._id}
                clientEmail={data.clientEmail || ''}
                companySettings={companySettings}
              />
            )}
            <button
              type="button"
              onClick={() => setStoreOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Palette size={14} /> Theme: {activeTheme.name}
            </button>
            {!isDataEmpty && (
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Download size={14} /> Download PDF
              </button>
            )}
          </div>
        </div>

        <div
          className={`rounded-lg shadow-sm border border-gray-200 min-h-[450px] text-sm overflow-hidden ${
            isCanvasTheme ? 'bg-slate-100 p-2' : `bg-white ${fontClass}`
          }`}
          style={{
            borderTopWidth: isBanner || isCanvasTheme ? '0px' : '4px',
            borderTopColor: accentColor,
          }}
        >
          {isDataEmpty ? (
            <div className="flex items-center justify-center h-64 p-6 text-gray-400 bg-white">
              Select a client and add line items (or click Edit below) to preview invoice
            </div>
          ) : isCanvasTheme ? (
            <CanvasLivePreview
              template={activeTheme}
              data={data}
              companySettings={companySettings}
              qrUrl={qrUrl}
              docType="invoice"
            />
          ) : (
            <>
              {/* Branded Header */}
              <div
                className={`p-6 pb-4 mb-5 ${
                  isBanner
                    ? 'text-white'
                    : isStripe
                    ? 'border-b border-l-8'
                    : 'border-b'
                } ${
                  isCentered
                    ? 'flex flex-col items-center text-center gap-3'
                    : 'flex justify-between items-start'
                }`}
                style={{
                  backgroundColor: isBanner ? accentColor : undefined,
                  borderLeftColor: isStripe ? accentColor : undefined,
                }}
              >
                <div className={`flex items-center gap-3 ${isCentered ? 'flex-col' : ''}`}>
                  {showLogo && companySettings?.logo && (
                    <img
                      src={companySettings.logo}
                      alt="Logo"
                      className="w-12 h-12 object-contain rounded bg-white/90 p-0.5"
                    />
                  )}
                  <div>
                    <h1
                      className={`text-xl font-bold ${
                        isBanner ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {companySettings?.companyName || 'Financialy Agency'}
                    </h1>
                    {companySettings?.address && (
                      <p
                        className={`text-xs max-w-xs ${
                          isBanner ? 'text-white/80' : 'text-gray-500'
                        }`}
                      >
                        {companySettings.address}
                      </p>
                    )}
                    {showGstin && companySettings?.gstin && (
                      <p
                        className={`text-xs font-medium ${
                          isBanner ? 'text-white/90' : 'text-gray-500'
                        }`}
                      >
                        GSTIN: {companySettings.gstin}
                      </p>
                    )}
                  </div>
                </div>

                <div className={isCentered ? 'text-center' : 'text-right'}>
                  <span
                    className="text-lg font-bold tracking-wide"
                    style={{ color: isBanner ? '#ffffff' : accentColor }}
                  >
                    INVOICE
                  </span>
                  <p
                    className={`text-xs font-semibold mt-0.5 ${
                      isBanner ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    #{data.invoiceNumber}
                  </p>
                  <p
                    className={`text-xs mt-1 ${
                      isBanner ? 'text-white/80' : 'text-gray-500'
                    }`}
                  >
                    {companySettings?.email}
                  </p>
                  <p
                    className={`text-xs ${
                      isBanner ? 'text-white/80' : 'text-gray-500'
                    }`}
                  >
                    {companySettings?.phone}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6">
                {/* Tinted Client & Due Date Bar */}
                <div
                  className="flex justify-between mb-5 p-3.5 rounded-xl"
                  style={{ backgroundColor: secondaryColor }}
                >
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold">Bill To</p>
                    <p className="font-bold text-gray-800 text-base">{data.clientName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase font-semibold">Due Date</p>
                    <p className="font-medium text-gray-800">
                      {data.dueDate ? new Date(data.dueDate).toLocaleDateString('en-IN') : '--'}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        data.status === 'Paid'
                          ? 'bg-green-100 text-green-700'
                          : data.status === 'Partially Paid' || data.status === 'Partial'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {data.status}
                    </span>
                  </div>
                </div>

                {/* Itemized Table */}
                <table
                  className={`w-full text-left border-collapse mb-5 ${
                    tableTheme === 'grid' ? 'border border-gray-300' : ''
                  }`}
                >
                  <thead>
                    <tr
                      className="text-xs uppercase"
                      style={
                        tableTheme === 'plain'
                          ? {
                              borderBottom: `2px solid ${accentColor}`,
                              color: accentColor,
                            }
                          : {
                              backgroundColor: accentColor,
                              color: '#ffffff',
                            }
                      }
                    >
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.items?.map((item, i) => (
                      <tr
                        key={i}
                        className={tableTheme === 'striped' && i % 2 === 1 ? 'bg-gray-50' : ''}
                      >
                        <td
                          className={`py-2.5 px-3 pr-4 ${
                            tableTheme === 'grid' ? 'border-r border-gray-300' : ''
                          }`}
                        >
                          <p className="font-semibold text-gray-800">{item.title || 'Service'}</p>
                          {item.description && (
                            <p className="text-xs text-gray-500">{item.description}</p>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-gray-800">
                          ₹{Number(item.price || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals & Balance */}
                <div className="border-t pt-3 space-y-1.5 text-right mb-5">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{Number(data.subtotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST ({data.gstRate || 0}%)</span>
                    <span>₹{Number(data.gstAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 pt-2 border-t">
                    <span>Total Amount</span>
                    <span>₹{Number(data.totalAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Amount Paid</span>
                    <span>- ₹{Number(data.paid || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Balance Due</span>
                    <span className={data.pending > 0 ? 'text-red-600' : 'text-green-600'}>
                      ₹{Number(data.pending || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Scannable UPI QR & Notes */}
                {(companySettings?.upiId || data.notes || footerText) && (
                  <div className="border-t pt-4 text-xs text-gray-600 space-y-3">
                    {showQrBlock && qrUrl && Number(data.pending || 0) > 0 ? (
                      <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <img
                          src={qrUrl}
                          alt="Scan to pay via UPI"
                          className="w-20 h-20 rounded-lg border border-gray-200 bg-white p-1 shrink-0"
                        />
                        <div className="space-y-1">
                          <p className="font-bold text-gray-900 flex items-center gap-1.5">
                            <QrCode size={14} style={{ color: accentColor }} /> Scan to Pay via UPI
                          </p>
                          <p>
                            <span className="font-semibold text-gray-800">UPI ID:</span>{' '}
                            {companySettings.upiId}
                          </p>
                          <p className="text-gray-500">
                            Pre-filled Due:{' '}
                            <strong className="text-emerald-700">
                              ₹{Number(data.pending).toLocaleString('en-IN')}
                            </strong>
                          </p>
                        </div>
                      </div>
                    ) : (
                      companySettings?.upiId && (
                        <p>
                          <span className="font-semibold text-gray-800">UPI ID:</span>{' '}
                          {companySettings.upiId}
                        </p>
                      )
                    )}
                    {data.notes && <p className="text-gray-500">{data.notes}</p>}
                    {footerText && (
                      <p className="text-center italic text-gray-500 pt-2">{footerText}</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Separate Save & Send PDF Buttons */}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button
          onClick={() => onSave(data)}
          disabled={isDataEmpty || isSaving || isSending}
          variant="secondary"
          className={`!bg-gray-800 !text-white hover:!bg-gray-900 ${
            isDataEmpty ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Save size={18} />
          {isSaving ? 'Saving...' : isEditing ? 'Update Invoice' : 'Save Invoice'}
        </Button>

        <Button
          onClick={handleEmailPDF}
          disabled={isDataEmpty || isSending || isSaving}
          className={`${isDataEmpty ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Send size={18} />
          {isSending ? 'Sending PDF...' : 'Send PDF to Client'}
        </Button>
      </div>

      {/* In-App PDF Template Marketplace Modal */}
      <TemplateStoreModal
        isOpen={storeOpen}
        onClose={() => setStoreOpen(false)}
        activeTemplateSlug={activeTheme.slug}
        onSelectTemplate={(tpl) => setActiveTheme(tpl)}
      />
    </Card>
  );
};

export default InvoicePreview;