import { useState, useEffect, useRef } from 'react';
import {
  X,
  Type,
  Square,
  Circle,
  Minus,
  Image as ImageIcon,
  Table,
  QrCode,
  Sparkles,
  Layers,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Save,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Shapes,
  Loader2,
  LayoutTemplate,
} from 'lucide-react';
import API from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CANVAS_W, CANVAS_H, resolveCanvasTokens } from '../../utils/canvasPdfRenderer';

const uid = () => `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const SAMPLE_DATA = {
  invoiceNumber: 'INV-2026-089',
  selectedTier: 'Enterprise Pro',
  clientName: 'Aram Media & OTT Pvt Ltd',
  dueDate: '2026-12-20',
  timeline: '4 Weeks Delivery',
  subtotal: 140000,
  gstRate: 18,
  gstAmount: 25200,
  totalAmount: 165200,
  paid: 65200,
  pending: 100000,
  notes: 'Thank you for partnering with us. Please settle via UPI QR or NEFT.',
  items: [
    { title: 'UI/UX Design System & Prototype', price: 35000 },
    { title: 'Full-Stack Web Platform Development', price: 85000 },
    { title: 'Cloud Deployment & Security Audit', price: 20000 },
  ],
};

const SAMPLE_COMPANY = {
  companyName: 'PixelCraft Digital Studio',
  address: '42 Anna Salai, Chennai, Tamil Nadu',
  email: 'billing@pixelcraft.in',
  phone: '+91 98765 43210',
  gstin: '33AABCU9603R1ZM',
  upiId: 'pixelcraft@okicici',
};

const DYNAMIC_CHIPS = [
  { label: 'Company Name', token: '{{companyName}}' },
  { label: 'Client Name', token: '{{clientName}}' },
  { label: 'Doc Title', token: '{{docTitle}}' },
  { label: 'Doc Number', token: '{{docNumber}}' },
  { label: 'Due / Timeline', token: '{{dateValue}}' },
  { label: 'Subtotal', token: '{{subtotal}}' },
  { label: 'GST Amount', token: '{{gstAmount}}' },
  { label: 'Grand Total', token: '{{totalAmount}}' },
  { label: 'Balance Due', token: '{{balanceDue}}' },
  { label: 'GSTIN', token: '{{gstin}}' },
  { label: 'UPI ID', token: '{{upiId}}' },
];

const QUICK_COLORS = ['#0f172a', '#2563eb', '#7c3aed', '#059669', '#dc2626', '#d97706', '#ffffff'];

const PRESET_STARTERS = {
  executive: [
    { id: uid(), type: 'rect', name: 'Header Banner', x: 0, y: 0, w: 595, h: 125, fill: '#0f172a', radius: 0 },
    { id: uid(), type: 'vector', vectorKind: 'corner_triangle', name: 'Accent Corner', x: 435, y: 0, w: 160, h: 125, fill: '#2563eb' },
    { id: uid(), type: 'image', name: 'Agency Logo', useCompanyLogo: true, x: 36, y: 32, w: 54, h: 54 },
    { id: uid(), type: 'text', name: 'Agency Title', text: '{{companyName}}', x: 104, y: 34, w: 260, h: 26, fontSize: 18, fontWeight: 'bold', color: '#ffffff' },
    { id: uid(), type: 'text', name: 'Agency Meta', text: '{{companyAddress}}\n{{gstin}}', x: 104, y: 62, w: 260, h: 36, fontSize: 9.5, color: '#cbd5e1' },
    { id: uid(), type: 'text', name: 'Document Title', text: '{{docTitle}}', x: 390, y: 34, w: 170, h: 28, fontSize: 20, fontWeight: 'bold', color: '#ffffff', align: 'right' },
    { id: uid(), type: 'text', name: 'Document Number', text: '{{docNumber}}', x: 390, y: 64, w: 170, h: 20, fontSize: 11, fontWeight: 'bold', color: '#93c5fd', align: 'right' },
    { id: uid(), type: 'rect', name: 'Client Card BG', x: 36, y: 148, w: 523, h: 64, fill: '#f1f5f9', radius: 8 },
    { id: uid(), type: 'text', name: 'Bill To Label', text: 'PREPARED FOR', x: 52, y: 158, w: 160, h: 14, fontSize: 8.5, fontWeight: 'bold', color: '#64748b' },
    { id: uid(), type: 'text', name: 'Client Name', text: '{{clientName}}', x: 52, y: 175, w: 280, h: 24, fontSize: 14, fontWeight: 'bold', color: '#0f172a' },
    { id: uid(), type: 'text', name: 'Date Label', text: '{{dateLabel}}', x: 380, y: 158, w: 160, h: 14, fontSize: 8.5, fontWeight: 'bold', color: '#64748b', align: 'right' },
    { id: uid(), type: 'text', name: 'Date Value', text: '{{dateValue}}', x: 380, y: 175, w: 160, h: 22, fontSize: 12, fontWeight: 'bold', color: '#0f172a', align: 'right' },
    { id: uid(), type: 'table', name: 'Items Table', x: 36, y: 235, w: 523, h: 210, headerFill: '#0f172a', headerText: '#ffffff', tableTheme: 'striped' },
    { id: uid(), type: 'text', name: 'Totals Block', text: 'Subtotal: {{subtotal}}\nGST ({{gstRate}}): {{gstAmount}}', x: 330, y: 470, w: 229, h: 40, fontSize: 11, color: '#475569', align: 'right' },
    { id: uid(), type: 'rect', name: 'Grand Total Pill', x: 330, y: 516, w: 229, h: 36, fill: '#2563eb', radius: 6 },
    { id: uid(), type: 'text', name: 'Grand Total Text', text: 'Total: {{totalAmount}}', x: 340, y: 525, w: 209, h: 22, fontSize: 13, fontWeight: 'bold', color: '#ffffff', align: 'right' },
    { id: uid(), type: 'qr', name: 'UPI QR Code', x: 36, y: 470, w: 82, h: 82 },
    { id: uid(), type: 'text', name: 'UPI Hint', text: 'Scan to Pay via UPI\n{{upiId}}\nDue: {{balanceDue}}', x: 128, y: 482, w: 180, h: 55, fontSize: 9.5, color: '#334155' },
    { id: uid(), type: 'vector', vectorKind: 'seal_badge', label: 'VERIFIED', name: 'Verified Seal', x: 475, y: 575, w: 72, h: 72, fill: '#10b981' },
    { id: uid(), type: 'line', name: 'Footer Divider', x: 36, y: 760, w: 523, h: 8, stroke: '#e2e8f0', strokeWidth: 1.5 },
    { id: uid(), type: 'text', name: 'Footer Notes', text: '{{notes}}', x: 36, y: 776, w: 523, h: 36, fontSize: 9, color: '#64748b', align: 'center' },
  ],
  wave: [
    { id: uid(), type: 'vector', vectorKind: 'wave_top', name: 'Wave Header', x: 0, y: 0, w: 595, h: 155, fill: '#7c3aed' },
    { id: uid(), type: 'text', name: 'Brand Name', text: '{{companyName}}', x: 40, y: 32, w: 300, h: 28, fontSize: 20, fontWeight: 'bold', color: '#ffffff' },
    { id: uid(), type: 'text', name: 'Doc Title', text: '{{docTitle}}', x: 380, y: 32, w: 175, h: 28, fontSize: 20, fontWeight: 'bold', color: '#fde68a', align: 'right' },
    { id: uid(), type: 'text', name: 'Client Name', text: 'To: {{clientName}}', x: 40, y: 175, w: 320, h: 24, fontSize: 15, fontWeight: 'bold', color: '#1e1b4b' },
    { id: uid(), type: 'table', name: 'Deliverables Table', x: 40, y: 225, w: 515, h: 220, headerFill: '#7c3aed', headerText: '#ffffff', tableTheme: 'grid' },
    { id: uid(), type: 'text', name: 'Total Summary', text: 'Grand Total: {{totalAmount}}', x: 300, y: 470, w: 255, h: 28, fontSize: 15, fontWeight: 'bold', color: '#7c3aed', align: 'right' },
    { id: uid(), type: 'qr', name: 'UPI QR', x: 40, y: 465, w: 80, h: 80 },
  ],
  blank: [],
};

const PdfTemplateBuilderModal = ({ isOpen, onClose, initialTemplate, onSaved }) => {
  const { showToast } = useToast();
  const artboardRef = useRef(null);
  const fileInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [zoom, setZoom] = useState(85);
  const [previewMode, setPreviewMode] = useState(false);
  const [canvasBg, setCanvasBg] = useState('#ffffff');
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editingTextId, setEditingTextId] = useState(null);
  const [snapLines, setSnapLines] = useState({ v: false, h: false });

  // Undo / Redo Stacks
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const [meta, setMeta] = useState({
    name: '',
    description: '',
    price: 199,
    accentColor: '#2563eb',
    isActive: true,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialTemplate) {
      setMeta({
        name: initialTemplate.name || '',
        description: initialTemplate.description || '',
        price: initialTemplate.price ?? 0,
        accentColor: initialTemplate.accentColor || '#2563eb',
        isActive: initialTemplate.isActive ?? true,
      });
      setCanvasBg(initialTemplate.canvasBg || '#ffffff');
      const loadedEls =
        initialTemplate.elements?.length > 0
          ? initialTemplate.elements
          : PRESET_STARTERS.executive.map((e) => ({ ...e, id: uid() }));
      setElements(loadedEls);
      setSelectedId(loadedEls[0]?.id || null);
    } else {
      setMeta({
        name: 'Custom Studio Theme',
        description: 'Custom vector-designed invoice & quotation template',
        price: 199,
        accentColor: '#2563eb',
        isActive: true,
      });
      setCanvasBg('#ffffff');
      const starter = PRESET_STARTERS.executive.map((e) => ({ ...e, id: uid() }));
      setElements(starter);
      setSelectedId(starter[0]?.id || null);
    }
    setHistory([]);
    setRedoStack([]);
    setEditingTextId(null);
  }, [isOpen, initialTemplate]);

  const commitElements = (updater) => {
    setElements((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setHistory((h) => [...h.slice(-25), prev]);
      setRedoStack([]);
      return next;
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((r) => [...r, elements]);
    setHistory((h) => h.slice(0, -1));
    setElements(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((h) => [...h, elements]);
    setRedoStack((r) => r.slice(0, -1));
    setElements(next);
  };

  const selectedEl = elements.find((el) => el.id === selectedId) || null;

  const updateSelected = (patch) => {
    if (!selectedId) return;
    setElements((prev) => prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)));
  };

  // --- ADD NEW FIGMA ELEMENTS ---
  const addElement = (type, extra = {}) => {
    const base = {
      id: uid(),
      type,
      x: 160,
      y: 260,
      w: 220,
      h: 45,
      opacity: 1,
      locked: false,
      hidden: false,
      ...extra,
    };

    if (type === 'text') {
      Object.assign(base, {
        name: 'Text Layer',
        text: 'Double-click to edit text',
        w: 240,
        h: 36,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'helvetica',
        color: '#0f172a',
        align: 'left',
        ...extra,
      });
    } else if (type === 'rect') {
      Object.assign(base, {
        name: 'Rectangle',
        w: 220,
        h: 90,
        fill: meta.accentColor || '#2563eb',
        radius: 8,
        strokeWidth: 0,
        stroke: '#0f172a',
        ...extra,
      });
    } else if (type === 'circle') {
      Object.assign(base, {
        name: 'Circle',
        w: 90,
        h: 90,
        fill: '#10b981',
        strokeWidth: 0,
        stroke: '#0f172a',
        ...extra,
      });
    } else if (type === 'line') {
      Object.assign(base, {
        name: 'Divider Line',
        x: 40,
        w: 515,
        h: 12,
        stroke: '#94a3b8',
        strokeWidth: 2,
        ...extra,
      });
    } else if (type === 'vector') {
      Object.assign(base, {
        name: extra.name || 'Vector Graphic',
        vectorKind: extra.vectorKind || 'seal_badge',
        label: extra.label || 'APPROVED',
        w: extra.w || 90,
        h: extra.h || 90,
        fill: extra.fill || '#2563eb',
      });
    } else if (type === 'table') {
      Object.assign(base, {
        name: 'Items Table',
        x: 36,
        y: 260,
        w: 523,
        h: 190,
        headerFill: meta.accentColor || '#2563eb',
        headerText: '#ffffff',
        tableTheme: 'striped',
      });
    } else if (type === 'qr') {
      Object.assign(base, {
        name: 'UPI QR Code',
        w: 90,
        h: 90,
      });
    }

    commitElements((prev) => [...prev, base]);
    setSelectedId(base.id);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      addElement('image', {
        name: file.name.slice(0, 18),
        src: reader.result,
        useCompanyLogo: false,
        w: 120,
        h: 120,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const duplicateSelected = () => {
    if (!selectedEl) return;
    const copy = {
      ...selectedEl,
      id: uid(),
      name: `${selectedEl.name} Copy`,
      x: Math.min(CANVAS_W - 40, selectedEl.x + 18),
      y: Math.min(CANVAS_H - 40, selectedEl.y + 18),
    };
    commitElements((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commitElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  const moveLayerOrder = (dir) => {
    if (!selectedId) return;
    const idx = elements.findIndex((el) => el.id === selectedId);
    if (idx === -1) return;
    const target = idx + dir;
    if (target < 0 || target >= elements.length) return;
    commitElements((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (editingTextId) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        deleteSelected();
      } else if (selectedEl && !selectedEl.locked) {
        const step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft') updateSelected({ x: Math.max(0, selectedEl.x - step) });
        if (e.key === 'ArrowRight') updateSelected({ x: Math.min(CANVAS_W - 10, selectedEl.x + step) });
        if (e.key === 'ArrowUp') updateSelected({ y: Math.max(0, selectedEl.y - step) });
        if (e.key === 'ArrowDown') updateSelected({ y: Math.min(CANVAS_H - 10, selectedEl.y + step) });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // --- MOUSE DRAG & 8-POINT RESIZE HANDLERS ---
  const startDragOrResize = (e, el, mode = 'move', handle = '') => {
    e.stopPropagation();
    setSelectedId(el.id);
    if (el.locked) return;

    const scale = zoom / 100;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { x: el.x, y: el.y, w: el.w, h: el.h };
    let moved = false;

    const onPointerMove = (moveEvt) => {
      const dx = (moveEvt.clientX - startX) / scale;
      const dy = (moveEvt.clientY - startY) / scale;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved = true;

      if (mode === 'move') {
        let nextX = Math.round(orig.x + dx);
        let nextY = Math.round(orig.y + dy);

        const centerX = nextX + orig.w / 2;
        const centerY = nextY + orig.h / 2;
        const snapV = Math.abs(centerX - CANVAS_W / 2) < 6;
        const snapH = Math.abs(centerY - CANVAS_H / 2) < 6;

        if (snapV) nextX = Math.round(CANVAS_W / 2 - orig.w / 2);
        if (snapH) nextY = Math.round(CANVAS_H / 2 - orig.h / 2);
        setSnapLines({ v: snapV, h: snapH });

        setElements((prev) =>
          prev.map((item) => (item.id === el.id ? { ...item, x: nextX, y: nextY } : item))
        );
      } else if (mode === 'resize') {
        let { x, y, w, h } = orig;
        if (handle.includes('e')) w = Math.max(16, Math.round(orig.w + dx));
        if (handle.includes('s')) h = Math.max(12, Math.round(orig.h + dy));
        if (handle.includes('w')) {
          const newW = Math.max(16, Math.round(orig.w - dx));
          x = Math.round(orig.x + (orig.w - newW));
          w = newW;
        }
        if (handle.includes('n')) {
          const newH = Math.max(12, Math.round(orig.h - dy));
          y = Math.round(orig.y + (orig.h - newH));
          h = newH;
        }

        setElements((prev) =>
          prev.map((item) => (item.id === el.id ? { ...item, x, y, w, h } : item))
        );
      }
    };

    const onPointerUp = () => {
      setSnapLines({ v: false, h: false });
      if (moved) {
        setHistory((h) => [...h.slice(-25), elements]);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // --- SAVE & PUBLISH TO STORE ---
  const handlePublish = async () => {
    if (!meta.name.trim()) {
      showToast('Enter a template name in the top bar first.', 'error');
      return;
    }
    setSaving(true);
    try {
      const autoSlug =
        initialTemplate?.slug ||
        meta.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload = {
        name: meta.name.trim(),
        slug: autoSlug,
        description: meta.description.trim(),
        price: Number(meta.price) || 0,
        accentColor: meta.accentColor,
        layoutStyle: 'modern',
        canvasMode: true,
        canvasBg,
        elements,
        isActive: meta.isActive,
      };

      let res;
      if (initialTemplate?._id) {
        res = await API.put(`/subscriptions/admin/templates/${initialTemplate._id}`, payload);
        showToast(`Template "${res.data.name}" updated!`, 'success');
      } else {
        res = await API.post('/subscriptions/admin/templates', payload);
        showToast(`Template "${res.data.name}" published to marketplace!`, 'success');
      }
      onSaved(res.data, Boolean(initialTemplate?._id));
      onClose();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to publish template.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white select-none">
      {/* TOP FIGMA TOOL BAR */}
      <div className="h-12 px-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        {/* Left: Title & Preset Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shrink-0">
            <LayoutTemplate size={15} />
          </div>
          <input
            type="text"
            value={meta.name}
            onChange={(e) => setMeta({ ...meta, name: e.target.value })}
            placeholder="Template Name..."
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white w-40 focus:outline-none focus:border-blue-500"
          />
          <select
            onChange={(e) => {
              const key = e.target.value;
              if (!key) return;
              const next = PRESET_STARTERS[key].map((item) => ({ ...item, id: uid() }));
              commitElements(next);
              setSelectedId(next[0]?.id || null);
              e.target.value = '';
            }}
            defaultValue=""
            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300"
          >
            <option value="" disabled>
              Presets...
            </option>
            <option value="executive">Executive Banner</option>
            <option value="wave">Purple Wave</option>
            <option value="blank">Clear Blank A4</option>
          </select>
        </div>

        {/* Center: Figma Creation Tools */}
        <div className="flex items-center gap-0.5 bg-slate-800/90 border border-slate-700 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => addElement('text')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Text"
          >
            <Type className="text-blue-400" size={14} /> Text
          </button>
          <button
            type="button"
            onClick={() => addElement('rect')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Rectangle"
          >
            <Square className="text-purple-400" size={14} /> Box
          </button>
          <button
            type="button"
            onClick={() => addElement('circle')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Circle"
          >
            <Circle className="text-emerald-400" size={14} /> Circle
          </button>
          <button
            type="button"
            onClick={() => addElement('line')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Line"
          >
            <Minus className="text-slate-400" size={14} /> Line
          </button>
          <button
            type="button"
            onClick={() =>
              addElement('vector', {
                vectorKind: 'seal_badge',
                label: 'VERIFIED',
                name: 'Vector Seal',
              })
            }
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Vector Graphic"
          >
            <Shapes className="text-amber-400" size={14} /> Vector
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Upload Image / Logo"
          >
            <ImageIcon className="text-pink-400" size={14} /> Image
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => addElement('table')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Dynamic Line Items Table"
          >
            <Table className="text-cyan-400" size={14} /> Table
          </button>
          <button
            type="button"
            onClick={() => addElement('qr')}
            className="px-2 py-1 rounded-lg hover:bg-slate-700 text-[11px] font-semibold flex items-center gap-1 text-slate-200"
            title="Add Dynamic UPI QR"
          >
            <QrCode className="text-emerald-300" size={14} /> QR
          </button>
        </div>

        {/* Right: Preview Toggle, Undo/Redo, Price & Publish */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
              previewMode
                ? 'bg-emerald-600/25 border-emerald-500 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
            title="Toggle between raw {{variables}} and live sample data"
          >
            {previewMode ? 'Live Data' : 'Tokens'}
          </button>

          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-1 text-slate-300 hover:text-white disabled:opacity-30"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1 text-slate-300 hover:text-white disabled:opacity-30"
              title="Redo"
            >
              <Redo2 size={14} />
            </button>
          </div>

          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-[11px] text-slate-400 mr-0.5">₹</span>
            <input
              type="number"
              min="0"
              value={meta.price}
              onChange={(e) => setMeta({ ...meta, price: e.target.value })}
              className="w-11 bg-transparent text-[11px] font-bold text-emerald-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow"
          >
            {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
            <span>{saving ? 'Saving...' : 'Publish'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            title="Close Studio"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* MAIN 3-PANE FIGMA WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANE: LAYERS & Z-ORDER */}
        <div className="w-56 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
          <div className="p-3 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="text-blue-400" size={13} /> Layers ({elements.length})
              </span>
              {selectedEl && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveLayerOrder(1)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-300"
                    title="Bring Forward"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLayerOrder(-1)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-300"
                    title="Send Backward"
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1">
              {[...elements].reverse().map((el) => {
                const isSel = el.id === selectedId;
                return (
                  <div
                    key={el.id}
                    onClick={() => setSelectedId(el.id)}
                    className={`px-2 py-1.5 rounded-lg text-xs flex items-center justify-between gap-1.5 cursor-pointer ${
                      isSel
                        ? 'bg-blue-600/30 border border-blue-500/50 text-white font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate text-[11px]">{el.name || el.type}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setElements((prev) =>
                            prev.map((item) =>
                              item.id === el.id ? { ...item, hidden: !item.hidden } : item
                            )
                          );
                        }}
                        className="p-0.5 text-slate-400 hover:text-white"
                      >
                        {el.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setElements((prev) =>
                            prev.map((item) =>
                              item.id === el.id ? { ...item, locked: !item.locked } : item
                            )
                          );
                        }}
                        className="p-0.5 text-slate-400 hover:text-white"
                      >
                        {el.locked ? (
                          <Lock className="text-amber-400" size={12} />
                        ) : (
                          <Unlock size={12} />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Zoom Bar */}
          <div className="p-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>A4 (595×842)</span>
            <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-lg">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(50, z - 10))}
                className="hover:text-white"
              >
                <ZoomOut size={13} />
              </button>
              <span className="font-mono text-[11px] text-white w-8 text-center">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(125, z + 10))}
                className="hover:text-white"
              >
                <ZoomIn size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* CENTER PANE: INTERACTIVE FIGMA A4 CANVAS */}
        <div
          onClick={() => {
            setSelectedId(null);
            setEditingTextId(null);
          }}
          className="flex-1 overflow-auto flex items-start justify-center p-8"
          style={{
            backgroundColor: '#090d16',
            backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div
            ref={artboardRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: `${CANVAS_W}px`,
              height: `${CANVAS_H}px`,
              backgroundColor: canvasBg,
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
            }}
            className="relative shadow-[0_25px_90px_rgba(0,0,0,0.85)] shrink-0 overflow-hidden"
          >
            {/* Center Snap Alignment Guides */}
            {snapLines.v && (
              <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[1px] bg-pink-500 z-40" />
            )}
            {snapLines.h && (
              <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1px] bg-pink-500 z-40" />
            )}

            {/* Render Interactive Elements */}
            {elements.map((el) => {
              if (el.hidden) return null;
              const isSelected = el.id === selectedId;
              const isEditingThisText = el.id === editingTextId;

              return (
                <div
                  key={el.id}
                  onPointerDown={(e) => startDragOrResize(e, el, 'move')}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (el.type === 'text' && !el.locked) setEditingTextId(el.id);
                  }}
                  style={{
                    position: 'absolute',
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: `${el.w}px`,
                    height: `${el.h}px`,
                    opacity: el.opacity ?? 1,
                    cursor: el.locked ? 'not-allowed' : 'move',
                  }}
                  className={`group ${
                    isSelected ? 'ring-2 ring-blue-500 z-30' : 'hover:ring-1 hover:ring-blue-400/60'
                  }`}
                >
                  {/* RECTANGLE */}
                  {el.type === 'rect' && (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: el.fill || '#2563eb',
                        borderRadius: `${el.radius || 0}px`,
                        border:
                          el.strokeWidth > 0
                            ? `${el.strokeWidth}px solid ${el.stroke || '#000'}`
                            : 'none',
                      }}
                    />
                  )}

                  {/* CIRCLE */}
                  {el.type === 'circle' && (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: el.fill || '#10b981',
                        borderRadius: '9999px',
                        border:
                          el.strokeWidth > 0
                            ? `${el.strokeWidth}px solid ${el.stroke || '#000'}`
                            : 'none',
                      }}
                    />
                  )}

                  {/* LINE */}
                  {el.type === 'line' && (
                    <div className="w-full h-full flex items-center">
                      <div
                        style={{
                          width: '100%',
                          height: `${Math.max(1, el.strokeWidth || 2)}px`,
                          backgroundColor: el.stroke || '#94a3b8',
                        }}
                      />
                    </div>
                  )}

                  {/* VECTOR GRAPHIC */}
                  {el.type === 'vector' && (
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
                          fill={el.fill || '#7c3aed'}
                        />
                      )}
                      {(el.vectorKind === 'seal_badge' || el.vectorKind === 'shield') && (
                        <g>
                          <circle cx="50" cy="50" r="46" fill={el.fill || '#10b981'} />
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
                  )}

                  {/* IMAGE / LOGO */}
                  {el.type === 'image' && (
                    <div className="w-full h-full overflow-hidden flex items-center justify-center">
                      {el.useCompanyLogo ? (
                        <div className="w-full h-full bg-blue-600/15 border border-dashed border-blue-500 rounded-lg flex flex-col items-center justify-center text-blue-700 text-[10px] font-bold">
                          <Sparkles size={14} />
                          <span>Logo</span>
                        </div>
                      ) : el.src ? (
                        <img
                          src={el.src}
                          alt="Layer"
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      ) : null}
                    </div>
                  )}

                  {/* TEXT LAYER */}
                  {el.type === 'text' && (
                    <>
                      {isEditingThisText ? (
                        <textarea
                          autoFocus
                          value={el.text}
                          onChange={(e) => updateSelected({ text: e.target.value })}
                          onBlur={() => setEditingTextId(null)}
                          onPointerDown={(e) => e.stopPropagation()}
                          style={{
                            fontSize: `${el.fontSize || 12}px`,
                            fontWeight: el.fontWeight || 'normal',
                            color: el.color || '#111827',
                            textAlign: el.align || 'left',
                          }}
                          className="w-full h-full bg-blue-50/40 border border-blue-500 outline-none resize-none p-0.5"
                        />
                      ) : (
                        <div
                          style={{
                            fontSize: `${el.fontSize || 12}px`,
                            fontWeight: el.fontWeight || 'normal',
                            color: el.color || '#111827',
                            textAlign: el.align || 'left',
                            lineHeight: 1.35,
                            whiteSpace: 'pre-wrap',
                          }}
                          className={`w-full h-full overflow-hidden ${
                            el.fontFamily === 'times'
                              ? 'font-serif'
                              : el.fontFamily === 'courier'
                              ? 'font-mono'
                              : 'font-sans'
                          }`}
                        >
                          {previewMode
                            ? resolveCanvasTokens(el.text, SAMPLE_DATA, SAMPLE_COMPANY, 'invoice')
                            : el.text}
                        </div>
                      )}
                    </>
                  )}

                  {/* DYNAMIC ITEMS TABLE */}
                  {el.type === 'table' && (
                    <div className="w-full h-full overflow-hidden border border-dashed border-blue-300/60">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr
                            style={{
                              backgroundColor: el.headerFill || '#0f172a',
                              color: el.headerText || '#ffffff',
                            }}
                          >
                            <th className="py-1.5 px-2.5 font-bold">Deliverable / Description</th>
                            <th className="py-1.5 px-2.5 text-right font-bold">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 text-gray-800">
                          {SAMPLE_DATA.items.map((item, idx) => (
                            <tr
                              key={idx}
                              className={
                                el.tableTheme === 'striped' && idx % 2 === 1 ? 'bg-gray-50' : ''
                              }
                            >
                              <td className="py-1.5 px-2.5">{item.title}</td>
                              <td className="py-1.5 px-2.5 text-right font-semibold">
                                ₹{item.price.toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* DYNAMIC UPI QR PLACEHOLDER */}
                  {el.type === 'qr' && (
                    <div className="w-full h-full bg-slate-100 border-2 border-dashed border-emerald-500 rounded-lg flex flex-col items-center justify-center text-emerald-700">
                      <QrCode size={26} />
                      <span className="text-[9px] font-bold mt-0.5">UPI QR</span>
                    </div>
                  )}

                  {/* 8 FIGMA RESIZE HANDLES WHEN SELECTED */}
                  {isSelected && !el.locked && (
                    <>
                      {[
                        { h: 'nw', cls: '-top-1.5 -left-1.5 cursor-nwse-resize' },
                        { h: 'n', cls: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
                        { h: 'ne', cls: '-top-1.5 -right-1.5 cursor-nesw-resize' },
                        { h: 'e', cls: 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize' },
                        { h: 'se', cls: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
                        { h: 's', cls: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
                        { h: 'sw', cls: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
                        { h: 'w', cls: 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize' },
                      ].map((pt) => (
                        <div
                          key={pt.h}
                          onPointerDown={(e) => startDragOrResize(e, el, 'resize', pt.h)}
                          className={`absolute w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-xs z-40 ${pt.cls}`}
                        />
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: FIGMA PROPERTIES INSPECTOR */}
        <div className="w-68 bg-slate-900 border-l border-slate-800 p-3.5 overflow-y-auto space-y-4 shrink-0">
          {!selectedEl ? (
            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Page & Store Settings
              </p>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs">
                <span className="text-slate-300">A4 Paper Fill</span>
                <input
                  type="color"
                  value={canvasBg}
                  onChange={(e) => setCanvasBg(e.target.value)}
                  className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs">
                <span className="text-slate-300">Card Badge Color</span>
                <input
                  type="color"
                  value={meta.accentColor}
                  onChange={(e) => setMeta({ ...meta, accentColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  Store Description
                </label>
                <textarea
                  rows="3"
                  value={meta.description}
                  onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                Click any element on the A4 canvas to drag, resize, or customize its properties.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Layer Name + Duplicate/Delete */}
              <div className="flex items-center justify-between gap-1.5">
                <input
                  type="text"
                  value={selectedEl.name || ''}
                  onChange={(e) => updateSelected({ name: e.target.value })}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white w-full"
                />
                <button
                  type="button"
                  onClick={duplicateSelected}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 shrink-0"
                  title="Duplicate (Ctrl+D)"
                >
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="p-1.5 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 shrink-0"
                  title="Delete Layer"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* X, Y, W, H Transform Grid */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Position & Size (px)
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { k: 'x', label: 'X' },
                    { k: 'y', label: 'Y' },
                    { k: 'w', label: 'W' },
                    { k: 'h', label: 'H' },
                  ].map((axis) => (
                    <div
                      key={axis.k}
                      className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1"
                    >
                      <span className="text-slate-400 font-bold text-[11px]">{axis.label}</span>
                      <input
                        type="number"
                        value={Math.round(selectedEl[axis.k] || 0)}
                        onChange={(e) => updateSelected({ [axis.k]: Number(e.target.value) })}
                        className="w-12 bg-transparent text-right font-mono text-xs text-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* TEXT PROPERTIES & DYNAMIC DATA CHIPS */}
              {selectedEl.type === 'text' && (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Text Content
                    </label>
                    <textarea
                      rows="2"
                      value={selectedEl.text}
                      onChange={(e) => updateSelected({ text: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white"
                    />
                  </div>

                  {/* Quick Insert Dynamic Data Variables */}
                  <div>
                    <p className="text-[10px] font-bold uppercase text-blue-400 mb-1">
                      Insert Dynamic Client Tag
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {DYNAMIC_CHIPS.map((chip) => (
                        <button
                          key={chip.token}
                          type="button"
                          onClick={() =>
                            updateSelected({ text: `${selectedEl.text} ${chip.token}`.trim() })
                          }
                          className="px-1.5 py-0.5 rounded bg-blue-500/15 hover:bg-blue-500/30 border border-blue-500/30 text-[10px] font-semibold text-blue-200"
                        >
                          + {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Font</label>
                      <select
                        value={selectedEl.fontFamily || 'helvetica'}
                        onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                        className="w-full px-2 py-1 text-xs bg-slate-800 border border-slate-700 rounded-lg"
                      >
                        <option value="helvetica">Sans</option>
                        <option value="times">Serif</option>
                        <option value="courier">Mono</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Size (px)</label>
                      <input
                        type="number"
                        min="7"
                        max="64"
                        value={selectedEl.fontSize || 12}
                        onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                        className="w-full px-2 py-1 text-xs bg-slate-800 border border-slate-700 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex bg-slate-800 border border-slate-700 rounded-lg p-0.5">
                      {[
                        { id: 'left', icon: AlignLeft },
                        { id: 'center', icon: AlignCenter },
                        { id: 'right', icon: AlignRight },
                      ].map(({ id, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => updateSelected({ align: id })}
                          className={`p-1.5 rounded ${
                            selectedEl.align === id ? 'bg-blue-600 text-white' : 'text-slate-400'
                          }`}
                        >
                          <Icon size={13} />
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateSelected({
                          fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold',
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        selectedEl.fontWeight === 'bold'
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      Bold
                    </button>

                    <input
                      type="color"
                      value={selectedEl.color || '#111827'}
                      onChange={(e) => updateSelected({ color: e.target.value })}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </div>
                </div>
              )}

              {/* SHAPE & VECTOR PROPERTIES */}
              {(selectedEl.type === 'rect' ||
                selectedEl.type === 'circle' ||
                selectedEl.type === 'vector') && (
                <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
                  {selectedEl.type === 'vector' && (
                    <>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Vector Shape Preset
                        </label>
                        <select
                          value={selectedEl.vectorKind || 'seal_badge'}
                          onChange={(e) => updateSelected({ vectorKind: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg"
                        >
                          <option value="seal_badge">Circular Seal Stamp</option>
                          <option value="corner_triangle">Corner Triangle Accent</option>
                          <option value="ribbon_slant">Slanted Header Ribbon</option>
                          <option value="wave_top">Top Wave Header</option>
                        </select>
                      </div>
                      {(selectedEl.vectorKind === 'seal_badge' ||
                        selectedEl.vectorKind === 'shield') && (
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            Stamp Text
                          </label>
                          <input
                            type="text"
                            value={selectedEl.label || ''}
                            onChange={(e) => updateSelected({ label: e.target.value })}
                            className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg"
                          />
                        </div>
                      )}
                    </>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800 border border-slate-700">
                      <span>Fill Color</span>
                      <input
                        type="color"
                        value={selectedEl.fill || '#2563eb'}
                        onChange={(e) => updateSelected({ fill: e.target.value })}
                        className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </div>
                    <div className="flex gap-1.5">
                      {QUICK_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateSelected({ fill: c })}
                          style={{ backgroundColor: c }}
                          className="w-5 h-5 rounded border border-white/25"
                        />
                      ))}
                    </div>
                  </div>

                  {selectedEl.type === 'rect' && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800 border border-slate-700">
                      <span>Corner Radius</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={selectedEl.radius || 0}
                        onChange={(e) => updateSelected({ radius: Number(e.target.value) })}
                        className="w-14 bg-slate-900 px-2 py-0.5 rounded text-right"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* LINE PROPERTIES */}
              {selectedEl.type === 'line' && (
                <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800 border border-slate-700">
                    <span>Line Color</span>
                    <input
                      type="color"
                      value={selectedEl.stroke || '#94a3b8'}
                      onChange={(e) => updateSelected({ stroke: e.target.value })}
                      className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800 border border-slate-700">
                    <span>Thickness (px)</span>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={selectedEl.strokeWidth || 2}
                      onChange={(e) => updateSelected({ strokeWidth: Number(e.target.value) })}
                      className="w-14 bg-slate-900 px-2 py-0.5 rounded text-right"
                    />
                  </div>
                </div>
              )}

              {/* TABLE PROPERTIES */}
              {selectedEl.type === 'table' && (
                <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800 border border-slate-700">
                    <span>Header Background</span>
                    <input
                      type="color"
                      value={selectedEl.headerFill || '#0f172a'}
                      onChange={(e) => updateSelected({ headerFill: e.target.value })}
                      className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Row Style</label>
                    <select
                      value={selectedEl.tableTheme || 'striped'}
                      onChange={(e) => updateSelected({ tableTheme: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg"
                    >
                      <option value="striped">Striped Rows</option>
                      <option value="grid">Full Grid Borders</option>
                      <option value="plain">Minimal Clean</option>
                    </select>
                  </div>
                </div>
              )}

              {/* OPACITY SLIDER FOR ALL LAYERS */}
              <div className="pt-3 border-t border-slate-800 text-xs">
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Layer Opacity</span>
                  <span>{Math.round((selectedEl.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={selectedEl.opacity ?? 1}
                  onChange={(e) => updateSelected({ opacity: Number(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfTemplateBuilderModal;