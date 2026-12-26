import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Send, Download, Save, Palette } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import TemplateStoreModal from '../common/TemplateStoreModal';
import CanvasLivePreview from '../common/CanvasLivePreview';
import SharePortalButton from '../common/SharePortalButton';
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

const QuotePreview = ({
  data = {},
  companySettings,
  onSave,
  onSendEmail,
  isSaving,
  isSending,
  isEditing,
}) => {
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
  const showMilestones = cfg.showQrOrMilestones !== false;
  const footerText = cfg.footerText || '';

  const isBanner = headerVariant === 'banner';
  const isStripe = headerVariant === 'stripe';
  const isCentered = headerVariant === 'centered';

  const fontClass =
    pdfFont === 'times' ? 'font-serif' : pdfFont === 'courier' ? 'font-mono' : 'font-sans';

  const buildPDFDocument = () => {
    const doc = new jsPDF('p', 'mm', 'a4');

    // Freeform Figma-Style Vector Template Rendering
    if (isCanvasTheme) {
      renderCanvasToJsPDF(doc, activeTheme, data, companySettings, '', 'quotation');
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
      doc.text(
        data.selectedTier ? `QUOTATION • ${data.selectedTier.toUpperCase()}` : 'QUOTATION',
        centerX,
        y,
        { align: 'center' }
      );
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

      // Right-side Quotation Title & Tier
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(16);
      if (isBanner) {
        doc.setTextColor(255, 255, 255);
      } else {
        doc.setTextColor(...themeRgb);
      }
      doc.text('QUOTATION', pageWidth - 14, isBanner ? 18 : 16, { align: 'right' });

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(9);
      if (data.selectedTier) {
        if (isBanner) {
          doc.setTextColor(253, 230, 138);
        } else {
          doc.setTextColor(126, 34, 206);
        }
        doc.text(data.selectedTier, pageWidth - 14, isBanner ? 24 : 22, { align: 'right' });
      }
      doc.setTextColor(isBanner ? 226 : 107, isBanner ? 232 : 114, isBanner ? 240 : 128);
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

    // 3. Tinted Prepared For & Est. Timeline Strip
    doc.setFillColor(...secondaryRgb);
    doc.roundedRect(14, y, pageWidth - 28, 18, 2, 2, 'F');

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text('PREPARED FOR', 18, y + 6);
    doc.text('EST. TIMELINE', pageWidth - 18, y + 6, { align: 'right' });

    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    doc.text(data.clientName || 'Client', 18, y + 13);

    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(10);
    doc.text(data.timeline || '--', pageWidth - 18, y + 13, { align: 'right' });
    y += 24;

    // 4. Project Scope
    if (data.projectScope) {
      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(75, 85, 99);
      const scopeLines = doc.splitTextToSize(data.projectScope, pageWidth - 28);
      doc.text(scopeLines, 14, y);
      y += scopeLines.length * 4.5 + 4;
    }

    // 5. Tech Stack
    if (data.techStack?.length > 0) {
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text(`TECH STACK: ${data.techStack.join('  •  ')}`, 14, y);
      y += 6;
    }

    // 6. Itemized Table
    const tableRows = (data.items || []).map((item) => [
      item.description ? `${item.title}\n${item.description}` : item.title || 'Item',
      `Rs. ${Number(item.price || 0).toLocaleString('en-IN')}`,
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Deliverable', 'Amount']],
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

    // 7. Totals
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
    doc.setFontSize(13);
    doc.setTextColor(...themeRgb);
    doc.text(
      `Grand Total:  Rs. ${Number(data.totalAmount || 0).toLocaleString('en-IN')}`,
      rightCol,
      y,
      { align: 'right' }
    );
    y += 10;

    // 8. Payment Milestones
    if (showMilestones && data.milestones?.length > 0) {
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      doc.text('PAYMENT SCHEDULE', 14, y);
      y += 5;

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(75, 85, 99);
      data.milestones.forEach((m) => {
        doc.text(`${m.stage} (${m.percentage}%)`, 14, y);
        doc.text(`Rs. ${Number(m.amount).toLocaleString('en-IN')}`, rightCol, y, {
          align: 'right',
        });
        y += 5;
      });
      y += 4;
    }

    // 9. Terms & Assumptions
    if (data.terms?.length > 0) {
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      doc.text('TERMS & ASSUMPTIONS', 14, y);
      y += 5;

      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      data.terms.forEach((term) => {
        const lines = doc.splitTextToSize(`• ${term}`, pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * 4 + 1;
      });
      y += 4;
    }

    // 10. Custom Studio Footer Note
    if (footerText) {
      doc.setFont(pdfFont, 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      doc.text(footerText, pageWidth / 2, Math.min(y + 6, 284), { align: 'center' });
    }

    return doc;
  };

  // 1-Click Local PDF Download
  const handleDownloadPDF = () => {
    const doc = buildPDFDocument();
    doc.save(`Quotation_${(data.clientName || 'Client').replace(/\s+/g, '_')}.pdf`);
  };

  // Email PDF Only
  const handleEmailPDF = () => {
    const doc = buildPDFDocument();
    const pdfBase64 = doc.output('datauristring');
    onSendEmail(data, pdfBase64);
  };

  return (
    <Card className="h-full flex flex-col justify-between bg-gray-50 border-dashed border-2">
      <div>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4 border-b pb-2">
          <h2 className="text-xl font-semibold text-gray-800">Branded Preview (Client View)</h2>
          <div className="flex flex-wrap items-center gap-2">
            {data._id && (
              <SharePortalButton
                docType="quotation"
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
              Select a client and click "Smart Auto-Generate" to see preview
            </div>
          ) : isCanvasTheme ? (
            <CanvasLivePreview
              template={activeTheme}
              data={data}
              companySettings={companySettings}
              docType="quotation"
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
                    QUOTATION
                  </span>
                  {data.selectedTier && (
                    <p
                      className={`text-xs font-semibold mt-0.5 ${
                        isBanner ? 'text-amber-200' : 'text-purple-600'
                      }`}
                    >
                      {data.selectedTier}
                    </p>
                  )}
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
                {/* Tinted Client & Timeline Strip */}
                <div
                  className="flex justify-between mb-4 p-3.5 rounded-xl"
                  style={{ backgroundColor: secondaryColor }}
                >
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold">Prepared For</p>
                    <p className="font-bold text-gray-800 text-base">{data.clientName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase font-semibold">Est. Timeline</p>
                    <p className="font-medium text-gray-800">{data.timeline || '--'}</p>
                  </div>
                </div>

                {data.projectScope && (
                  <div className="mb-4 bg-gray-50 p-3 rounded text-gray-700 text-xs leading-relaxed">
                    {data.projectScope}
                  </div>
                )}

                {/* Recommended Tech Stack */}
                {data.techStack?.length > 0 && (
                  <div className="mb-5">
                    <p className="text-xs text-gray-400 uppercase font-semibold mb-1.5">
                      Recommended Tech Stack
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.techStack.map((tech, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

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
                      <th className="py-2.5 px-3">Deliverable</th>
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
                          <p className="font-semibold text-gray-800">{item.title || 'Item'}</p>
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

                {/* Totals */}
                <div className="border-t pt-3 space-y-1.5 text-right mb-5">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{Number(data.subtotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST ({data.gstRate || 0}%)</span>
                    <span>₹{Number(data.gstAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                    <span>Grand Total</span>
                    <span style={{ color: accentColor }}>
                      ₹{Number(data.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Payment Milestones */}
                {showMilestones && data.milestones?.length > 0 && (
                  <div className="mb-5 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <p className="text-xs font-bold text-gray-700 uppercase mb-2">
                      Payment Schedule
                    </p>
                    <div className="space-y-1 text-xs">
                      {data.milestones.map((m, i) => (
                        <div key={i} className="flex justify-between text-gray-700">
                          <span>
                            {m.stage} ({m.percentage}%)
                          </span>
                          <span className="font-semibold">
                            ₹{Number(m.amount).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Terms & Conditions */}
                {data.terms?.length > 0 && (
                  <div className="border-t pt-3">
                    <p className="text-xs font-bold text-gray-600 uppercase mb-1.5">
                      Terms & Assumptions
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-500">
                      {data.terms.map((term, i) => (
                        <li key={i}>{term}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Custom Studio Footer Note */}
                {footerText && (
                  <p className="text-center italic text-xs text-gray-500 pt-4 mt-3 border-t border-gray-100">
                    {footerText}
                  </p>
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
          {isSaving ? 'Saving...' : isEditing ? 'Update Quotation' : 'Save Quotation'}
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

export default QuotePreview;