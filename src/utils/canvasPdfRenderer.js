import autoTable from 'jspdf-autotable';

export const CANVAS_W = 595; // A4 width at 72 DPI
export const CANVAS_H = 842; // A4 height at 72 DPI
const PX_TO_MM = 210 / CANVAS_W; // Exact conversion to 210mm x 297mm A4

export const hexToRgb = (hex = '#2563eb') => {
  const clean = (hex || '#2563eb').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

// Resolve dynamic tokens like {{clientName}}, {{totalAmount}} with live Invoice/Quote data
export const resolveCanvasTokens = (rawText = '', data = {}, companySettings = {}, docType = 'invoice') => {
  if (!rawText) return '';
  const fmt = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;
  const formattedDate = data.dueDate
    ? new Date(data.dueDate).toLocaleDateString('en-IN')
    : data.timeline || new Date().toLocaleDateString('en-IN');

  const map = {
    '{{companyName}}': companySettings?.companyName || 'Financialy Agency',
    '{{companyAddress}}': companySettings?.address || 'Chennai, Tamil Nadu',
    '{{companyEmail}}': companySettings?.email || 'hello@agency.in',
    '{{companyPhone}}': companySettings?.phone || '+91 98765 43210',
    '{{gstin}}': companySettings?.gstin ? `GSTIN: ${companySettings.gstin}` : '',
    '{{upiId}}': companySettings?.upiId ? `UPI: ${companySettings.upiId}` : '',
    '{{docTitle}}': docType === 'quotation' ? 'QUOTATION' : 'INVOICE',
    '{{docNumber}}': data.invoiceNumber ? `#${data.invoiceNumber}` : data.selectedTier || '#DOC-001',
    '{{clientName}}': data.clientName || 'Client Name',
    '{{dateLabel}}': docType === 'quotation' ? 'EST. TIMELINE' : 'DUE DATE',
    '{{dateValue}}': formattedDate,
    '{{subtotal}}': fmt(data.subtotal),
    '{{gstRate}}': `${data.gstRate || 0}%`,
    '{{gstAmount}}': fmt(data.gstAmount),
    '{{totalAmount}}': fmt(data.totalAmount),
    '{{paidAmount}}': fmt(data.paid),
    '{{balanceDue}}': fmt(data.pending),
    '{{notes}}': data.notes || data.projectScope || '',
  };

  let output = String(rawText);
  Object.entries(map).forEach(([token, val]) => {
    output = output.split(token).join(val);
  });
  return output;
};

// Render a freeform Figma-style template into a jsPDF instance
export const renderCanvasToJsPDF = (doc, template, data = {}, companySettings = {}, qrDataUrl = '', docType = 'invoice') => {
  const elements = template?.elements || [];

  // 1. Page Background
  if (template?.canvasBg && template.canvasBg !== '#ffffff') {
    doc.setFillColor(...hexToRgb(template.canvasBg));
    doc.rect(0, 0, 210, 297, 'F');
  }

  // 2. Render each layer in exact z-order
  for (const el of elements) {
    if (el.hidden) continue;

    const x = (el.x || 0) * PX_TO_MM;
    const y = (el.y || 0) * PX_TO_MM;
    const w = (el.w || 100) * PX_TO_MM;
    const h = (el.h || 40) * PX_TO_MM;

    // RECTANGLE / BANNER / CARD
    if (el.type === 'rect') {
      const fillRgb = hexToRgb(el.fill || '#2563eb');
      doc.setFillColor(...fillRgb);
      const r = (el.radius || 0) * PX_TO_MM;
      if (el.strokeWidth > 0 && el.stroke) {
        doc.setDrawColor(...hexToRgb(el.stroke));
        doc.setLineWidth(el.strokeWidth * PX_TO_MM);
        doc.roundedRect(x, y, w, h, r, r, 'FD');
      } else {
        doc.roundedRect(x, y, w, h, r, r, 'F');
      }
    }

    // CIRCLE / ORB / BADGE
    else if (el.type === 'circle') {
      const fillRgb = hexToRgb(el.fill || '#2563eb');
      doc.setFillColor(...fillRgb);
      const rx = w / 2;
      const ry = h / 2;
      if (el.strokeWidth > 0 && el.stroke) {
        doc.setDrawColor(...hexToRgb(el.stroke));
        doc.setLineWidth(el.strokeWidth * PX_TO_MM);
        doc.ellipse(x + rx, y + ry, rx, ry, 'FD');
      } else {
        doc.ellipse(x + rx, y + ry, rx, ry, 'F');
      }
    }

    // LINE DIVIDER
    else if (el.type === 'line') {
      doc.setDrawColor(...hexToRgb(el.stroke || '#cbd5e1'));
      doc.setLineWidth(Math.max(0.2, (el.strokeWidth || 2) * PX_TO_MM));
      doc.line(x, y + h / 2, x + w, y + h / 2);
    }

    // VECTOR GRAPHICS (Triangle Corner, Diagonal Ribbon, Star, Seal, Verified Shield)
    else if (el.type === 'vector') {
      const fillRgb = hexToRgb(el.fill || '#2563eb');
      doc.setFillColor(...fillRgb);

      if (el.vectorKind === 'corner_triangle') {
        doc.triangle(x, y, x + w, y, x + w, y + h, 'F');
      } else if (el.vectorKind === 'ribbon_slant') {
        doc.lines(
          [
            [w, 0],
            [-w * 0.12, h],
            [-w, 0],
          ],
          x + w * 0.12,
          y,
          [1, 1],
          'F',
          true
        );
      } else if (el.vectorKind === 'seal_badge' || el.vectorKind === 'shield') {
        doc.circle(x + w / 2, y + h / 2, Math.min(w, h) / 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.max(7, (el.h || 40) * 0.2));
        doc.text(el.label || 'VERIFIED', x + w / 2, y + h / 2 + 1.5, { align: 'center' });
      } else {
        doc.roundedRect(x, y, w, h, 3, 3, 'F');
      }
    }

    // IMAGE / COMPANY LOGO
    else if (el.type === 'image') {
      const imgSrc = el.useCompanyLogo ? companySettings?.logo : el.src;
      if (imgSrc) {
        try {
          doc.addImage(imgSrc, 'PNG', x, y, w, h);
        } catch (err) {
          console.warn('Canvas image skipped in PDF:', err);
        }
      }
    }

    // FREEFORM TEXT (Static or Dynamic {{variables}})
    else if (el.type === 'text') {
      const resolved = resolveCanvasTokens(el.text, data, companySettings, docType);
      if (!resolved) continue;

      const font = el.fontFamily || 'helvetica';
      const weight = el.fontWeight === 'bold' ? 'bold' : 'normal';
      doc.setFont(font, weight);
      doc.setFontSize((el.fontSize || 12) * 0.92);
      doc.setTextColor(...hexToRgb(el.color || '#111827'));

      const align = el.align || 'left';
      const textX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
      const lines = doc.splitTextToSize(resolved, w);
      doc.text(lines, textX, y + (el.fontSize || 12) * PX_TO_MM * 0.85, { align });
    }

    // DYNAMIC LINE ITEMS TABLE
    else if (el.type === 'table') {
      const rows = (data.items || []).map((item) => [
        item.description ? `${item.title}\n${item.description}` : item.title || 'Service',
        `Rs. ${Number(item.price || 0).toLocaleString('en-IN')}`,
      ]);

      const headerBg = hexToRgb(el.headerFill || '#2563eb');
      const headerTxt = hexToRgb(el.headerText || '#ffffff');

      autoTable(doc, {
        startY: y,
        head: [[docType === 'quotation' ? 'Deliverable' : 'Description', 'Amount']],
        body: rows.length > 0 ? rows : [['Project Deliverable', 'Rs. 0']],
        theme: el.tableTheme || 'striped',
        headStyles: {
          fillColor: headerBg,
          textColor: headerTxt,
          fontSize: 8.5,
          fontStyle: 'bold',
        },
        bodyStyles: { fontSize: 8.5, textColor: [31, 41, 55] },
        columnStyles: { 1: { halign: 'right', cellWidth: w * 0.28 } },
        margin: { left: x, right: Math.max(5, 210 - (x + w)) },
        tableWidth: w,
      });
    }

    // DYNAMIC UPI QR CODE
    else if (el.type === 'qr') {
      if (qrDataUrl && Number(data.pending || 0) > 0) {
        try {
          const size = Math.min(w, h);
          doc.addImage(qrDataUrl, 'PNG', x, y, size, size);
        } catch (err) {
          console.warn('QR image skipped:', err);
        }
      }
    }
  }
};