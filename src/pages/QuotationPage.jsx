import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import QuoteForm from '../components/quotations/QuoteForm';
import QuotePreview from '../components/quotations/QuotePreview';
import Card from '../components/common/Card';
import { Pencil, Trash2, FileText } from 'lucide-react';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import TableToolbar from '../components/common/TableToolbar';
import SharePortalButton from '../components/common/SharePortalButton';

const QUOTE_STATUS_STYLES = {
  Approved: 'bg-emerald-50 text-emerald-700',
  'Revision Requested': 'bg-amber-50 text-amber-700',
  Sent: 'bg-green-50 text-green-700',
  Saved: 'bg-blue-50 text-blue-700',
};

const QuotationPage = () => {
  const location = useLocation();
  const preselectedClient = location.state?.clientName || '';
  const { showToast, confirmDelete } = useToast();
  const [previewData, setPreviewData] = useState({});
  const [companySettings, setCompanySettings] = useState(null);
  const [savedQuotes, setSavedQuotes] = useState([]);
  const [editingQuote, setEditingQuote] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchQuotations = async () => {
    try {
      const res = await API.get('/quotations');
      setSavedQuotes(res.data);
    } catch (error) {
      console.error('Error loading saved quotations:', error);
    }
  };

  const filteredQuotes = savedQuotes.filter((qt) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      qt.clientName?.toLowerCase().includes(q) ||
      qt.selectedTier?.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'All' ? true : (qt.status || 'Saved') === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const quoteFilters = [
    { label: 'All', value: 'All', count: savedQuotes.length },
    {
      label: 'Saved',
      value: 'Saved',
      count: savedQuotes.filter((q) => (q.status || 'Saved') === 'Saved').length,
    },
    {
      label: 'Sent',
      value: 'Sent',
      count: savedQuotes.filter((q) => q.status === 'Sent').length,
    },
    {
      label: 'Approved',
      value: 'Approved',
      count: savedQuotes.filter((q) => q.status === 'Approved').length,
    },
    {
      label: 'Revision Requested',
      value: 'Revision Requested',
      count: savedQuotes.filter((q) => q.status === 'Revision Requested').length,
    },
  ];

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await API.get('/settings');
        setCompanySettings(res.data);
      } catch (error) {
        console.error('Error loading company settings:', error);
      }
    };
    fetchSettings();
    fetchQuotations();
  }, []);

  const buildPayload = (data, status) => ({
    clientName: data.clientName,
    selectedTier: data.selectedTier,
    projectScope: data.projectScope,
    items: data.items,
    subtotal: data.subtotal,
    gstRate: data.gstRate,
    gstAmount: data.gstAmount,
    totalAmount: data.totalAmount,
    timeline: data.timeline,
    techStack: data.techStack,
    milestones: data.milestones,
    terms: data.terms,
    status,
  });

  // 1. Save or Update Quotation (Backend auto-creates / auto-syncs linked Invoice)
  const handleSaveQuote = async (data) => {
    setIsSaving(true);
    try {
      if (editingQuote?._id) {
        const payload = buildPayload(data, editingQuote.status || 'Saved');
        const res = await API.put(`/quotations/${editingQuote._id}`, payload);
        setEditingQuote(res.data);
        showToast('Quotation & linked Invoice updated!');
      } else {
        const payload = buildPayload(data, 'Saved');
        const res = await API.post('/quotations', payload);
        setEditingQuote(res.data);
        showToast('Quotation saved & linked Invoice auto-generated!');
      }

      fetchQuotations();
    } catch (error) {
      console.error('Error saving quotation:', error);
      showToast(error.response?.data?.message || 'Failed to save quotation.');
    } finally {
      setIsSaving(false);
    }
  };

  // 2. Send PDF to Client (Updates status to Sent)
  const handleSendEmail = async (data, pdfBase64) => {
    setIsSending(true);
    try {
      const res = await API.post('/quotations/send-email', {
        clientName: data.clientName,
        totalAmount: data.totalAmount,
        timeline: data.timeline,
        pdfBase64,
      });

      if (editingQuote?._id) {
        const updated = await API.put(`/quotations/${editingQuote._id}`, buildPayload(data, 'Sent'));
        setEditingQuote(updated.data);
      } else {
        const created = await API.post('/quotations', buildPayload(data, 'Sent'));
        setEditingQuote(created.data);
      }

      fetchQuotations();
      showToast(res.data.message || 'Quotation PDF emailed to client!');
    } catch (error) {
      console.error('Error sending quotation email:', error);
      showToast(error.response?.data?.message || 'Failed to email quotation PDF.');
    } finally {
      setIsSending(false);
    }
  };

  const handleEditQuote = (quote) => {
    setEditingQuote(quote);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteQuote = async (id) => {
    const confirmed = await confirmDelete('Are you sure you want to delete this quotation?');
    if (!confirmed) return;

    try {
      await API.delete(`/quotations/${id}`);
      setSavedQuotes((prev) => prev.filter((q) => q._id !== id));
      if (editingQuote?._id === id) setEditingQuote(null);
    } catch (error) {
      console.error('Error deleting quotation:', error);
      showToast('Failed to delete quotation.');
    }
  };

  // Keep saved/edited quotation _id & clientEmail attached for SharePortalButton
  const mergedPreviewData = editingQuote?._id
    ? {
        ...previewData,
        _id: editingQuote._id,
        clientEmail: editingQuote.clientEmail || previewData.clientEmail || '',
      }
    : previewData;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Smart Quotation Generator</h1>
        <p className="text-gray-600 mt-1">
          Generate itemized market-rate quotes with your custom rate card and company branding.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch mb-10">
        <QuoteForm
          onPreviewUpdate={setPreviewData}
          defaultGstRate={companySettings?.defaultGstRate ?? 18}
          editingQuote={editingQuote}
          onCancelEdit={() => setEditingQuote(null)}
          preselectedClient={preselectedClient}
        />
        <QuotePreview
          data={mergedPreviewData}
          companySettings={companySettings}
          onSave={handleSaveQuote}
          onSendEmail={handleSendEmail}
          isSaving={isSaving}
          isSending={isSending}
          isEditing={Boolean(editingQuote)}
        />
      </div>

      <Card className="overflow-x-auto p-0">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2">
          <FileText size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-800">Saved Quotations History</h2>
        </div>
        <TableToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search client or package tier..."
          filters={quoteFilters}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
        {savedQuotes.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No quotations saved yet. Generate and save your first quote above!
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                <th className="py-3.5 px-4 font-semibold">Client & Date</th>
                <th className="py-3.5 px-4 font-semibold">Package Tier</th>
                <th className="py-3.5 px-4 font-semibold">Timeline</th>
                <th className="py-3.5 px-4 font-semibold">Grand Total</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredQuotes.map((quote) => {
                const statusLabel = quote.status || 'Saved';
                return (
                  <tr key={quote._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-gray-800">{quote.clientName}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(quote.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
                        {quote.selectedTier || 'Standard'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">{quote.timeline}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">
                      ₹{Number(quote.totalAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          QUOTE_STATUS_STYLES[statusLabel] || QUOTE_STATUS_STYLES.Saved
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <SharePortalButton
                          docType="quotation"
                          docId={quote._id}
                          clientEmail={quote.clientEmail || ''}
                          companySettings={companySettings}
                          className="!px-2 !py-1 !text-[11px] whitespace-nowrap"
                        />
                        <button
                          type="button"
                          onClick={() => handleEditQuote(quote)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Quotation"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuote(quote._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Quotation"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default QuotationPage;