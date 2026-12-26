import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  Settings,
  ArrowRight,
  CornerDownLeft,
  X,
} from 'lucide-react';
import API from '../../services/api';

const QUICK_ACTIONS = [
  { id: 'nav-dashboard', label: 'Go to Dashboard', sub: 'Overview & analytics', path: '/', icon: LayoutDashboard },
  { id: 'nav-clients', label: 'Manage Clients / Add Client', sub: 'Clients directory', path: '/clients', icon: Users },
  { id: 'nav-quotes', label: 'Create Smart Quotation', sub: 'Auto-generate quote & PDF', path: '/quotations', icon: FileText },
  { id: 'nav-invoices', label: 'Invoices & Payments', sub: 'Track dues & send reminders', path: '/invoices', icon: Receipt },
  { id: 'nav-settings', label: 'Company Settings & Rate Card', sub: 'Branding, GST, Tech Stack', path: '/settings', icon: Settings },
];

const CommandPalette = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [data, setData] = useState({ clients: [], quotations: [], invoices: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch latest data when palette opens
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }

    setTimeout(() => inputRef.current?.focus(), 50);

    const fetchAll = async () => {
      setLoading(true);
      try {
        const [cRes, qRes, iRes] = await Promise.all([
          API.get('/clients'),
          API.get('/quotations'),
          API.get('/invoices'),
        ]);
        setData({
          clients: cRes.data || [],
          quotations: qRes.data || [],
          invoices: iRes.data || [],
        });
      } catch (err) {
        console.error('Command Palette fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [isOpen]);

  // Build filtered result items
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    // 1. Quick Actions
    QUICK_ACTIONS.forEach((act) => {
      if (!q || act.label.toLowerCase().includes(q) || act.sub.toLowerCase().includes(q)) {
        list.push({
          ...act,
          category: 'Quick Actions',
          onSelect: () => navigate(act.path),
        });
      }
    });

    // 2. Clients (Direct jump to Create Quote for that client)
    data.clients
      .filter((c) => !q || c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((client) => {
        list.push({
          id: `client-${client._id}`,
          category: 'Clients',
          label: client.name,
          sub: `Create quote • ${client.email || 'No email'}`,
          icon: Users,
          onSelect: () => navigate('/quotations', { state: { clientName: client.name } }),
        });
      });

    // 3. Invoices
    data.invoices
      .filter(
        (inv) =>
          !q ||
          inv.clientName?.toLowerCase().includes(q) ||
          inv.invoiceNumber?.toLowerCase().includes(q) ||
          inv.status?.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((inv) => {
        list.push({
          id: `inv-${inv._id}`,
          category: 'Invoices',
          label: `${inv.invoiceNumber || 'INV'} — ${inv.clientName}`,
          sub: `₹${Number(inv.totalAmount || 0).toLocaleString('en-IN')} • ${inv.status}`,
          icon: Receipt,
          onSelect: () => navigate('/invoices'),
        });
      });

    // 4. Quotations
    data.quotations
      .filter(
        (qt) =>
          !q ||
          qt.clientName?.toLowerCase().includes(q) ||
          qt.selectedTier?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((qt) => {
        list.push({
          id: `quote-${qt._id}`,
          category: 'Quotations',
          label: `${qt.clientName} (${qt.selectedTier || 'Standard'})`,
          sub: `₹${Number(qt.totalAmount || 0).toLocaleString('en-IN')} • ${qt.status || 'Saved'}`,
          icon: FileText,
          onSelect: () => navigate('/quotations'),
        });
      });

    return list;
  }, [query, data, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Arrow & Enter navigation
  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      results[activeIndex].onSelect();
      setIsOpen(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-[2px] pt-[12vh] p-4"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="bg-white w-full max-w-xl rounded-2xl border border-gray-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search clients, invoices, quotations, or jump to a page..."
            className="w-full text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1 text-gray-400 hover:text-gray-600 rounded"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2">
          {loading && results.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">Loading workspace...</div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No results found for &quot;{query}&quot;
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              const showCategory = idx === 0 || results[idx - 1].category !== item.category;

              return (
                <div key={item.id}>
                  {showCategory && (
                    <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {item.category}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.onSelect();
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                      isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-semibold truncate">{item.label}</p>
                        <p className="text-xs text-gray-400 truncate">{item.sub}</p>
                      </div>
                    </div>
                    {isActive && <ArrowRight size={14} className="text-blue-500 shrink-0" />}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Hints */}
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft size={12} /> Select
            </span>
            <span>↑↓ Navigate</span>
            <span>ESC Close</span>
          </div>
          <span className="font-medium text-gray-500">Financialy Quick Search</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;