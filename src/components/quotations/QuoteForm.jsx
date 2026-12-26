import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Input from '../common/Input';
import Button from '../common/Button';
import { Wand2, Plus, Trash2, Loader2, CheckCircle2, Zap, Layers, X } from 'lucide-react';
import API from '../../services/api';

const QuoteForm = ({
  onPreviewUpdate,
  defaultGstRate = 18,
  editingQuote,
  onCancelEdit,
  preselectedClient = '',
}) => {
  const [loading, setLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [aiStatus, setAiStatus] = useState('');
  const [dbClients, setDbClients] = useState([]);

  const [generatedPackages, setGeneratedPackages] = useState(null);
  const [activeTier, setActiveTier] = useState('standard');
  const [engineMeta, setEngineMeta] = useState({
    urgencyApplied: false,
    complexityLevel: 'Standard',
  });

  const [quoteData, setQuoteData] = useState({
    clientName: preselectedClient || '',
    selectedTier: 'Standard',
    projectScope: '',
    timeline: '',
    items: [{ title: '', description: '', price: 0 }],
    gstRate: defaultGstRate,
    manualGstAmount: null,
    techStack: [],
    terms: [],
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
    if (!editingQuote) {
      setQuoteData((prev) => ({ ...prev, gstRate: defaultGstRate }));
    }
  }, [defaultGstRate, editingQuote]);

  useEffect(() => {
    if (preselectedClient && !editingQuote) {
      setQuoteData((prev) => ({ ...prev, clientName: preselectedClient }));
    }
  }, [preselectedClient, editingQuote]);

  const buildMilestones = (grandTotal) => {
    const adv = Math.round(grandTotal * 0.3);
    const mid = Math.round(grandTotal * 0.4);
    const final = Math.max(0, grandTotal - adv - mid);
    return [
      { stage: 'Project Kickoff (Advance)', percentage: 30, amount: adv },
      { stage: 'Mid-Way Demo & Review', percentage: 40, amount: mid },
      { stage: 'Final Delivery & Handover', percentage: 30, amount: final },
    ];
  };

  const syncPreview = (updated) => {
    const subtotal = updated.items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const gstAmount =
      updated.manualGstAmount !== null && updated.manualGstAmount !== ''
        ? Number(updated.manualGstAmount)
        : Math.round((subtotal * (Number(updated.gstRate) || 0)) / 100);
    const totalAmount = subtotal + gstAmount;
    const milestones = buildMilestones(totalAmount);

    setQuoteData(updated);
    onPreviewUpdate({
      ...updated,
      subtotal,
      gstAmount,
      totalAmount,
      milestones,
    });
  };

  useEffect(() => {
    if (editingQuote) {
      const loaded = {
        clientName: editingQuote.clientName || '',
        selectedTier: editingQuote.selectedTier || 'Standard',
        projectScope: editingQuote.projectScope || '',
        timeline: editingQuote.timeline || '',
        items: editingQuote.items?.length
          ? editingQuote.items.map(({ title, description, price }) => ({ title, description, price }))
          : [{ title: '', description: '', price: 0 }],
        gstRate: editingQuote.gstRate ?? defaultGstRate,
        manualGstAmount: editingQuote.gstAmount ?? null,
        techStack: editingQuote.techStack || [],
        terms: editingQuote.terms || [],
      };
      setGeneratedPackages(null);
      syncPreview(loaded);
    }
  }, [editingQuote]);

  const handleGenerate = async () => {
    if (!quoteData.clientName) return alert('Select a Client first!');
    const selectedClient = dbClients.find((c) => c.name === quoteData.clientName);
    if (!selectedClient) return;

    setLoading(true);
    setAiProgress(25);
    setAiStatus('Checking requirements & custom rate card...');

    try {
      const res = await API.post('/quotations/generate-ai', {
        clientName: selectedClient.name,
        requirement: selectedClient.requirement,
        minAmount: selectedClient.minAmount,
      });

      setAiProgress(75);
      setAiStatus('Building Basic, Standard & Pro packages...');

      const { packages, techStack, terms, urgencyApplied, complexityLevel } = res.data;
      setGeneratedPackages(packages);
      setActiveTier('standard');
      setEngineMeta({ urgencyApplied, complexityLevel });

      const stdPkg = packages.standard;
      const updated = {
        ...quoteData,
        selectedTier: stdPkg.label,
        projectScope: stdPkg.projectScope,
        timeline: stdPkg.timeline,
        items: stdPkg.items,
        techStack: techStack || [],
        terms: terms || [],
        manualGstAmount: null,
      };
      syncPreview(updated);

      setAiProgress(100);
      setAiStatus('3-Tier Quotation Generated!');

      setTimeout(() => {
        setLoading(false);
        setAiProgress(0);
        setAiStatus('');
      }, 1200);
    } catch (error) {
      setLoading(false);
      setAiProgress(0);
      setAiStatus('');
      console.error('Generation Error:', error);
      alert(error.response?.data?.message || 'Quotation generation failed.');
    }
  };

  const handleTierSwitch = (tierKey) => {
    if (!generatedPackages || !generatedPackages[tierKey]) return;
    setActiveTier(tierKey);
    const pkg = generatedPackages[tierKey];
    syncPreview({
      ...quoteData,
      selectedTier: pkg.label,
      projectScope: pkg.projectScope,
      timeline: pkg.timeline,
      items: pkg.items,
      manualGstAmount: null,
    });
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...quoteData, [name]: value };
    if (name === 'gstRate') updated.manualGstAmount = null;
    syncPreview(updated);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...quoteData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    syncPreview({ ...quoteData, items: newItems });
  };

  const addItemRow = () => {
    syncPreview({
      ...quoteData,
      items: [...quoteData.items, { title: '', description: '', price: 0 }],
    });
  };

  const removeItemRow = (index) => {
    const newItems = quoteData.items.filter((_, i) => i !== index);
    syncPreview({ ...quoteData, items: newItems });
  };

  const subtotal = quoteData.items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const autoGst = Math.round((subtotal * (Number(quoteData.gstRate) || 0)) / 100);
  const displayedGst = quoteData.manualGstAmount !== null ? quoteData.manualGstAmount : autoGst;

  return (
    <Card className="h-full">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {editingQuote ? 'Edit Quotation' : 'Smart Quotation Editor'}
          </h2>
          {editingQuote && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="text-xs text-red-600 hover:underline flex items-center gap-1 mt-0.5"
            >
              <X size={12} /> Cancel Edit (Switch to New)
            </button>
          )}
        </div>
        <Button
          onClick={handleGenerate}
          disabled={loading}
          variant="secondary"
          className="!bg-purple-100 !text-purple-700 hover:!bg-purple-200 disabled:opacity-60"
        >
          {loading ? (
            <><Loader2 size={16} className="animate-spin" /> Generating...</>
          ) : (
            <><Wand2 size={16} /> Smart Auto-Generate</>
          )}
        </Button>
      </div>

      {loading && (
        <div className="mb-4 p-3 rounded-lg bg-purple-50 border border-purple-100">
          <div className="flex justify-between items-center text-xs font-medium mb-1.5">
            <span className={`flex items-center gap-1.5 ${aiProgress === 100 ? 'text-green-700' : 'text-purple-700'}`}>
              {aiProgress === 100 ? <CheckCircle2 size={15} className="text-green-600" /> : <Loader2 size={14} className="animate-spin" />}
              {aiStatus}
            </span>
            <span>{aiProgress}%</span>
          </div>
          <div className="w-full bg-purple-200/70 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${aiProgress === 100 ? 'bg-green-500' : 'bg-purple-600'}`}
              style={{ width: `${aiProgress}%` }}
            />
          </div>
        </div>
      )}

      {generatedPackages && (
        <div className="mb-5 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-2.5">
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Select Package Tier</span>
            <div className="flex gap-2">
              {engineMeta.urgencyApplied && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  <Zap size={12} /> Rush 1.25x
                </span>
              )}
              {engineMeta.complexityLevel === 'Enterprise' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
                  <Layers size={12} /> Enterprise 1.35x
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'basic', name: 'Basic (MVP)' },
              { key: 'standard', name: 'Standard' },
              { key: 'pro', name: 'Pro (Full)' },
            ].map((tier) => (
              <button
                key={tier.key}
                type="button"
                onClick={() => handleTierSwitch(tier.key)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${
                  activeTier === tier.key
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {tier.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Select Client</label>
            <select
              name="clientName"
              value={quoteData.clientName}
              onChange={handleFieldChange}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">-- Choose a Client --</option>
              {dbClients.map((client) => (
                <option key={client._id} value={client.name}>
                  {client.name} (Min: ₹{client.minAmount})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Estimated Timeline"
            name="timeline"
            value={quoteData.timeline}
            onChange={handleFieldChange}
            placeholder="e.g. 3-4 Weeks"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Executive Summary / Scope</label>
          <textarea
            name="projectScope"
            value={quoteData.projectScope}
            onChange={handleFieldChange}
            rows="3"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-gray-700">Itemized Breakdown</label>
            <button
              type="button"
              onClick={addItemRow}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Plus size={14} /> Add Line Item
            </button>
          </div>

          <div className="space-y-2">
            {quoteData.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-start bg-gray-50 p-2 rounded-lg border border-gray-100">
                <div className="col-span-4">
                  <input
                    type="text"
                    placeholder="Item Title"
                    value={item.title}
                    onChange={(e) => handleItemChange(idx, 'title', e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded bg-white"
                  />
                </div>
                <div className="col-span-4">
                  <input
                    type="text"
                    placeholder="Short description"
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
                    disabled={quoteData.items.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
          <Input label="GST Rate (%)" name="gstRate" type="number" value={quoteData.gstRate} onChange={handleFieldChange} />
          <Input label="GST Amount (₹) - Manual Edit" name="manualGstAmount" type="number" value={displayedGst} onChange={handleFieldChange} />
        </div>
      </div>
    </Card>
  );
};

export default QuoteForm;