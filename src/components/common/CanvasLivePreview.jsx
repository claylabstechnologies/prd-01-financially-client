import { QrCode, Image as ImageIcon } from 'lucide-react';
import { CANVAS_W, CANVAS_H, resolveCanvasTokens } from '../../utils/canvasPdfRenderer';

const CanvasLivePreview = ({
  template,
  data = {},
  companySettings = {},
  qrUrl = '',
  docType = 'invoice',
}) => {
  const elements = template?.elements || [];

  return (
    <div className="w-full overflow-x-auto flex justify-center py-2">
      <div
        style={{
          width: `${CANVAS_W}px`,
          minHeight: `${CANVAS_H}px`,
          backgroundColor: template?.canvasBg || '#ffffff',
        }}
        className="relative shadow-md border border-gray-200 rounded-sm overflow-hidden shrink-0"
      >
        {elements.map((el) => {
          if (el.hidden) return null;

          const baseStyle = {
            position: 'absolute',
            left: `${el.x}px`,
            top: `${el.y}px`,
            width: `${el.w}px`,
            height: `${el.h}px`,
            opacity: el.opacity ?? 1,
          };

          if (el.type === 'rect') {
            return (
              <div
                key={el.id}
                style={{
                  ...baseStyle,
                  backgroundColor: el.fill || '#2563eb',
                  borderRadius: `${el.radius || 0}px`,
                  border:
                    el.strokeWidth > 0 ? `${el.strokeWidth}px solid ${el.stroke || '#000'}` : 'none',
                }}
              />
            );
          }

          if (el.type === 'circle') {
            return (
              <div
                key={el.id}
                style={{
                  ...baseStyle,
                  backgroundColor: el.fill || '#2563eb',
                  borderRadius: '9999px',
                  border:
                    el.strokeWidth > 0 ? `${el.strokeWidth}px solid ${el.stroke || '#000'}` : 'none',
                }}
              />
            );
          }

          if (el.type === 'line') {
            return (
              <div key={el.id} style={baseStyle} className="flex items-center">
                <div
                  style={{
                    width: '100%',
                    height: `${Math.max(1, el.strokeWidth || 2)}px`,
                    backgroundColor: el.stroke || '#cbd5e1',
                  }}
                />
              </div>
            );
          }

          if (el.type === 'vector') {
            return (
              <div key={el.id} style={baseStyle}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                  {el.vectorKind === 'corner_triangle' && (
                    <polygon points="0,0 100,0 100,100" fill={el.fill || '#2563eb'} />
                  )}
                  {el.vectorKind === 'ribbon_slant' && (
                    <polygon points="12,0 100,0 88,100 0,100" fill={el.fill || '#2563eb'} />
                  )}
                  {el.vectorKind === 'wave_top' && (
                    <path
                      d="M0,0 L100,0 L100,72 Q75,100 50,75 T0,82 Z"
                      fill={el.fill || '#2563eb'}
                    />
                  )}
                  {(el.vectorKind === 'seal_badge' || el.vectorKind === 'shield') && (
                    <g>
                      <circle cx="50" cy="50" r="46" fill={el.fill || '#2563eb'} />
                      <circle
                        cx="50"
                        cy="50"
                        r="39"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <text
                        x="50"
                        y="54"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="14"
                        fontWeight="bold"
                      >
                        {el.label || 'VERIFIED'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            );
          }

          if (el.type === 'image') {
            const imgSrc = el.useCompanyLogo ? companySettings?.logo : el.src;
            return (
              <div
                key={el.id}
                style={baseStyle}
                className="overflow-hidden flex items-center justify-center"
              >
                {imgSrc ? (
                  <img src={imgSrc} alt="Brand" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full border border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400 text-[10px]">
                    <ImageIcon size={14} />
                  </div>
                )}
              </div>
            );
          }

          if (el.type === 'text') {
            const fontClass =
              el.fontFamily === 'times'
                ? 'font-serif'
                : el.fontFamily === 'courier'
                ? 'font-mono'
                : 'font-sans';
            return (
              <div
                key={el.id}
                style={{
                  ...baseStyle,
                  fontSize: `${el.fontSize || 12}px`,
                  fontWeight: el.fontWeight || 'normal',
                  color: el.color || '#111827',
                  textAlign: el.align || 'left',
                  lineHeight: 1.35,
                  whiteSpace: 'pre-wrap',
                }}
                className={fontClass}
              >
                {resolveCanvasTokens(el.text, data, companySettings, docType)}
              </div>
            );
          }

          if (el.type === 'table') {
            return (
              <div key={el.id} style={baseStyle} className="overflow-hidden">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: el.headerFill || '#2563eb',
                        color: el.headerText || '#ffffff',
                      }}
                    >
                      <th className="py-1.5 px-2.5 font-bold">
                        {docType === 'quotation' ? 'Deliverable' : 'Description'}
                      </th>
                      <th className="py-1.5 px-2.5 text-right font-bold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(data.items || []).map((item, i) => (
                      <tr
                        key={i}
                        className={el.tableTheme === 'striped' && i % 2 === 1 ? 'bg-gray-50' : ''}
                      >
                        <td className="py-1.5 px-2.5 font-medium text-gray-800">
                          {item.title || 'Service'}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-semibold text-gray-900">
                          ₹{Number(item.price || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          if (el.type === 'qr') {
            return (
              <div
                key={el.id}
                style={baseStyle}
                className="flex items-center justify-center bg-white border border-gray-200 rounded p-1"
              >
                {qrUrl && Number(data.pending || 0) > 0 ? (
                  <img src={qrUrl} alt="UPI QR" className="w-full h-full object-contain" />
                ) : (
                  <QrCode className="text-gray-400" size={24} />
                )}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};

export default CanvasLivePreview;