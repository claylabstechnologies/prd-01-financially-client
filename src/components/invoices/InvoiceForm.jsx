import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Input from '../common/Input';
import { Plus, Trash2, X } from 'lucide-react';
import API from '../../services/api';

const getDefaultDueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
};

const InvoiceForm = ({ onPreviewUpdate, defaultGstRate = 18, editingInvoice, onCancelEdit }) => {
  const [dbClients, setDbClients] = useState([]);
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    clientName: '',
    dueDate: getDefaultDueDate(),
    items: [{ title: '', description: '', price: 0 }],
    gstRate: defaultGstRate,
    manualGstAmount: null,
    paid: 0,
    notes: 'Thank you for your business! Please clear the balance before the due date.',
  });

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await API.get('/clients');
        setDbClients(res.data);
      } catch (error) {
        console.error('Error fetching clients:', error);
      }
    };
    fetchClients();
  }, []);

  useEffect(() => {
    if (!editingInvoice) {
      setInvoiceData((prev) => ({ ...prev, gstRate: defaultGstRate }));
    }
  }, [defaultGstRate, editingInvoice]);

  const syncPreview = (updated) => {
    const subtotal = updated.items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const gstAmount =
      updated.manualGstAmount !== null && updated.manualGstAmount !== ''
        ? Number(updated.manualGstAmount)
        : Math.round((subtotal * (Number(updated.gstRate) || 0)) / 100);
    const totalAmount = subtotal + gstAmount;
    const paid = Math.min(totalAmount, Math.max(0, Number(updated.paid) || 0));
    const pending = Math.max(0, totalAmount - paid);
    const status = pending === 0 && totalAmount > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending';

    setInvoiceData(updated);
    onPreviewUpdate({
      ...updated,
      subtotal,
      gstAmount,
      totalAmount,
      paid,
      pending,
      status,
    });
  };

  // Load existing invoice into form when Edit is clicked
  useEffect(() => {
    if (editingInvoice) {
      const loadedItems =
        editingInvoice.items?.length > 0
          ? editingInvoice.items.map(({ title, description, price }) => ({ title, description, price }))
          : [
              {
                title: 'Project Deliverable',
                description: 'Invoice balance',
                price: editingInvoice.subtotal || editingInvoice.totalAmount || 0,
              },
            ];

      const loaded = {
        invoiceNumber: editingInvoice.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
        clientName: editingInvoice.clientName || '',
        dueDate: editingInvoice.dueDate
          ? new Date(editingInvoice.dueDate).toISOString().split('T')[0]
          : getDefaultDueDate(),
        items: loadedItems,
        gstRate: editingInvoice.gstRate ?? 0,
        manualGstAmount: editingInvoice.gstAmount ?? 0,
        paid: editingInvoice.paid || 0,
        notes: editingInvoice.notes || '',
      };
      syncPreview(loaded);
    }
  }, [editingInvoice]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...invoiceData, [name]: value };
    if (name === 'gstRate') updated.manualGstAmount = null;
    syncPreview(updated);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    syncPreview({ ...invoiceData, items: newItems });
  };

  const addItemRow = () => {
    syncPreview({
      ...invoiceData,
      items: [...invoiceData.items, { title: '', description: '', price: 0 }],
    });
  };

  const removeItemRow = (index) => {
    const newItems = invoiceData.items.filter((_, i) => i !== index);
    syncPreview({ ...invoiceData, items: newItems });
  };

  const subtotal = invoiceData.items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const autoGst = Math.round((subtotal * (Number(invoiceData.gstRate) || 0)) / 100);
  const displayedGst = invoiceData.manualGstAmount !== null ? invoiceData.manualGstAmount : autoGst;

  return (
    <Card className="h-full">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
          </h2>
          {editingInvoice && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="text-xs text-red-600 hover:underline flex items-center gap-1 mt-0.5"
            >
              <X size={12} /> Cancel Edit (Switch to New)
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Invoice Number"
            name="invoiceNumber"
            value={invoiceData.invoiceNumber}
            onChange={handleFieldChange}
          />
          <Input
            label="Due Date"
            name="dueDate"
            type="date"
            value={invoiceData.dueDate}
            onChange={handleFieldChange}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Select Client</label>
          <select
            name="clientName"
            value={invoiceData.clientName}
            onChange={handleFieldChange}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">-- Choose a Client --</option>
            {dbClients.map((client) => (
              <option key={client._id} value={client.name}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        {/* Itemized Breakdown */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-gray-700">Line Items</label>
            <button
              type="button"
              onClick={addItemRow}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Plus size={14} /> Add Line Item
            </button>
          </div>

          <div className="space-y-2">
            {invoiceData.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-start bg-gray-50 p-2 rounded-lg border border-gray-100">
                <div className="col-span-4">
                  <input
                    type="text"
                    placeholder="Service / Item"
                    value={item.title}
                    onChange={(e) => handleItemChange(idx, 'title', e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded bg-white"
                  />
                </div>
                <div className="col-span-4">
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded bg-white"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    placeholder="₹ Price"
                    value={item.price}
                    onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded bg-white"
                  />
                </div>
                <div className="col-span-1 flex justify-center pt-1.5">
                  <button
                    type="button"
                    onClick={() => removeItemRow(idx)}
                    className="text-gray-400 hover:text-red-500"
                    disabled={invoiceData.items.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GST & Paid Amount */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-gray-100">
          <Input
            label="GST Rate (%)"
            name="gstRate"
            type="number"
            value={invoiceData.gstRate}
            onChange={handleFieldChange}
          />
          <Input
            label="GST Amount (₹)"
            name="manualGstAmount"
            type="number"
            value={displayedGst}
            onChange={handleFieldChange}
          />
          <Input
            label="Amount Already Paid (₹)"
            name="paid"
            type="number"
            value={invoiceData.paid}
            onChange={handleFieldChange}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Invoice Notes / Payment Instructions</label>
          <textarea
            name="notes"
            value={invoiceData.notes}
            onChange={handleFieldChange}
            rows="2"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </Card>
  );
};

export default InvoiceForm;