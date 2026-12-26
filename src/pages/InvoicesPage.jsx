import { useState, useEffect } from 'react';
import InvoiceForm from '../components/invoices/InvoiceForm';
import InvoicePreview from '../components/invoices/InvoicePreview';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Pencil, Trash2, Mail, IndianRupee, BellRing, Receipt } from 'lucide-react';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import PaymentModal from '../components/invoices/PaymentModal';
import TableToolbar from '../components/common/TableToolbar';
import PortalProofsPanel from '../components/common/PortalProofsPanel';
import SharePortalButton from '../components/common/SharePortalButton';

const InvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [previewData, setPreviewData] = useState({});
  const [companySettings, setCompanySettings] = useState(null);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { showToast, confirmDelete } = useToast();
  const [paymentModalInvoice, setPaymentModalInvoice] = useState(null);
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchInvoices = async () => {
    try {
      const res = await API.get('/invoices');
      setInvoices(res.data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    }
  };

  const isOverdue = (inv) => inv.pending > 0 && inv.dueDate && new Date(inv.dueDate) < new Date();

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      inv.clientName?.toLowerCase().includes(q) ||
      inv.invoiceNumber?.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'Overdue'
          ? isOverdue(inv)
          : inv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const invoiceFilters = [
    { label: 'All', value: 'All', count: invoices.length },
    { label: 'Pending', value: 'Pending', count: invoices.filter((i) => i.status === 'Pending').length },
    { label: 'Partially Paid', value: 'Partially Paid', count: invoices.filter((i) => i.status === 'Partially Paid').length },
    { label: 'Paid', value: 'Paid', count: invoices.filter((i) => i.status === 'Paid').length },
    { label: 'Overdue', value: 'Overdue', count: invoices.filter((i) => isOverdue(i)).length },
  ];

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await API.get('/settings');
        setCompanySettings(res.data);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    fetchSettings();
    fetchInvoices();
  }, []);

  const handleSaveInvoice = async (data) => {
    setIsSaving(true);
    try {
      const payload = {
        invoiceNumber: data.invoiceNumber,
        clientName: data.clientName,
        items: data.items,
        subtotal: data.subtotal,
        gstRate: data.gstRate,
        gstAmount: data.gstAmount,
        totalAmount: data.totalAmount,
        paid: data.paid,
        pending: data.pending,
        dueDate: data.dueDate,
        status: data.status,
        notes: data.notes,
      };

      if (editingInvoice?._id) {
        const res = await API.put(`/invoices/${editingInvoice._id}`, payload);
        setEditingInvoice(res.data);
        showToast('Invoice updated in Database!');
      } else {
        const res = await API.post('/invoices', payload);
        setEditingInvoice(res.data);
        showToast('Invoice created & saved!');
      }
      fetchInvoices();
    } catch (error) {
      console.error('Error saving invoice:', error);
      showToast(error.response?.data?.message || 'Failed to save invoice.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendInvoiceEmail = async (data, pdfBase64) => {
    setIsSending(true);
    try {
      const res = await API.post('/invoices/send-email', {
        invoiceId: editingInvoice?._id,
        clientName: data.clientName,
        invoiceNumber: data.invoiceNumber,
        totalAmount: data.totalAmount,
        pending: data.pending,
        dueDate: data.dueDate,
        pdfBase64,
      });
      fetchInvoices();
      showToast(res.data.message || 'Invoice PDF emailed to client!');
    } catch (error) {
      console.error('Error sending invoice PDF:', error);
      showToast(error.response?.data?.message || 'Failed to email invoice PDF.');
    } finally {
      setIsSending(false);
    }
  };

  const handleRecordPayment = (invoice) => {
    setPaymentModalInvoice(invoice);
  };

  const handleConfirmPayment = async ({ amount, mode, proofImage, note }) => {
    if (!paymentModalInvoice?._id) return;
    setIsRecordingPayment(true);
    try {
      await API.put(`/invoices/${paymentModalInvoice._id}/pay`, {
        amount,
        mode,
        proofImage,
        note,
      });
      setPaymentModalInvoice(null);
      fetchInvoices();
      showToast(`₹${Number(amount).toLocaleString('en-IN')} recorded via ${mode}!`, 'success');
    } catch (error) {
      console.error('Payment update error:', error);
      showToast(error.response?.data?.message || 'Failed to update payment.', 'error');
    } finally {
      setIsRecordingPayment(false);
    }
  };

  const handleSendReminder = async (id) => {
    try {
      const res = await API.post(`/invoices/${id}/remind`);
      showToast(res.data.message);
    } catch (error) {
      console.error('Reminder error:', error);
      showToast(error.response?.data?.message || 'Failed to send reminder.');
    }
  };

  const handleAutoRemindAll = async () => {
    try {
      const res = await API.post('/invoices/auto-remind');
      showToast(res.data.message);
    } catch (error) {
      console.error('Auto-remind error:', error);
      showToast('Failed to trigger auto-reminders.');
    }
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteInvoice = async (id) => {
    const confirmed = await confirmDelete('Are you sure you want to delete this invoice?');
    if (!confirmed) return;
    try {
      await API.delete(`/invoices/${id}`);
      setInvoices((prev) => prev.filter((inv) => inv._id !== id));
      if (editingInvoice?._id === id) setEditingInvoice(null);
    } catch (error) {
      console.error('Delete invoice error:', error);
      showToast('Failed to delete invoice.');
    }
  };

  // Ensure saved/edited invoice ID & email stay attached when passed to InvoicePreview
  const mergedPreviewData = editingInvoice?._id
    ? {
        ...previewData,
        _id: editingInvoice._id,
        clientEmail: editingInvoice.clientEmail || previewData.clientEmail || '',
      }
    : previewData;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Invoices & Payments</h1>
          <p className="text-gray-600 mt-1">
            Create branded invoices, track partial payments, and automate follow-up reminders.
          </p>
        </div>
        <Button
          onClick={handleAutoRemindAll}
          variant="secondary"
          className="!bg-amber-100 !text-amber-800 hover:!bg-amber-200"
        >
          <BellRing size={16} /> Auto-Remind All Pending
        </Button>
      </div>

      {/* Pending Client Portal Payment Proofs Queue (auto-hides when empty) */}
      <div className="mb-8 empty:hidden">
        <PortalProofsPanel invoices={invoices} onVerified={fetchInvoices} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch mb-10">
        <InvoiceForm
          onPreviewUpdate={setPreviewData}
          defaultGstRate={companySettings?.defaultGstRate ?? 18}
          editingInvoice={editingInvoice}
          onCancelEdit={() => setEditingInvoice(null)}
        />
        <InvoicePreview
          data={mergedPreviewData}
          companySettings={companySettings}
          onSave={handleSaveInvoice}
          onSendEmail={handleSendInvoiceEmail}
          isSaving={isSaving}
          isSending={isSending}
          isEditing={Boolean(editingInvoice)}
        />
      </div>

      <Card className="overflow-x-auto p-0">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2">
          <Receipt size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-800">All Invoices</h2>
        </div>
        <TableToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search by client or invoice #..."
          filters={invoiceFilters}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
        {invoices.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No invoices found. Create your first invoice above!
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                <th className="py-3.5 px-4 font-semibold">Invoice & Client</th>
                <th className="py-3.5 px-4 font-semibold">Total</th>
                <th className="py-3.5 px-4 font-semibold">Paid</th>
                <th className="py-3.5 px-4 font-semibold">Pending</th>
                <th className="py-3.5 px-4 font-semibold">Due Date</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredInvoices.map((inv) => (
                <tr key={inv._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-gray-800">{inv.clientName}</p>
                    <p className="text-xs text-gray-400">{inv.invoiceNumber || 'INV'}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-gray-800">
                    ₹{Number(inv.totalAmount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-green-600 font-medium">
                    ₹{Number(inv.paid || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-red-600 font-bold">
                    ₹{Number(inv.pending || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN') : '--'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          inv.status === 'Paid'
                            ? 'bg-green-50 text-green-700'
                            : inv.status === 'Partially Paid'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                      {inv.emailSent && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                          Invoice Sent to Client
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <SharePortalButton
                        docType="invoice"
                        docId={inv._id}
                        clientEmail={inv.clientEmail || ''}
                        companySettings={companySettings}
                        className="!px-2 !py-1 !text-[11px] whitespace-nowrap"
                      />
                      {inv.pending > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRecordPayment(inv)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Record Payment"
                          >
                            <IndianRupee size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendReminder(inv._id)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Send Email Reminder"
                          >
                            <Mail size={16} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEditInvoice(inv)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit / Preview Invoice"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInvoice(inv._id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Invoice"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {paymentModalInvoice && (
        <PaymentModal
          invoice={paymentModalInvoice}
          companySettings={companySettings}
          onClose={() => setPaymentModalInvoice(null)}
          onSubmit={handleConfirmPayment}
        />
      )}
    </div>
  );
};

export default InvoicesPage;