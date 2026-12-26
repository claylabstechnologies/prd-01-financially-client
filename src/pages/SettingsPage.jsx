import { useState, useEffect } from 'react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { Upload, Save, Building2, IndianRupee, Cpu } from 'lucide-react';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import AccountSecurityCard from '../components/settings/AccountSecurityCard';

const DEFAULT_RATES = {
  ui_ux: 8000,
  auth: 5000,
  ecommerce: 15000,
  payment: 7000,
  admin: 12000,
  backend: 10000,
  mobile: 20000,
  booking: 10000,
  messaging: 6000,
  ai: 14000,
  seo: 4500,
  qa_deploy: 4000,
};

const RATE_LABELS = {
  ui_ux: 'UI/UX & Frontend',
  auth: 'Auth & Roles',
  ecommerce: 'E-Commerce Store',
  payment: 'Payment Gateway',
  admin: 'Admin Dashboard',
  backend: 'Backend & DB',
  mobile: 'Mobile App',
  booking: 'Booking Engine',
  messaging: 'Email / WhatsApp showToasts',
  ai: 'AI / Automation',
  seo: 'SEO & CMS',
  qa_deploy: 'QA & Deployment',
};

const DEFAULT_TECH_STACK = {
  webFrontend: 'React.js',
  seoFrontend: 'Next.js',
  styling: 'Tailwind CSS',
  backend: 'Node.js & Express',
  database: 'MongoDB',
  sqlDatabase: 'PostgreSQL',
  mobile: 'React Native / Flutter',
  aiAutomation: 'Python',
};

const TECH_STACK_LABELS = {
  webFrontend: 'Default Web Frontend',
  seoFrontend: 'SEO / E-Commerce Frontend',
  styling: 'UI / CSS Framework',
  backend: 'Backend Framework',
  database: 'Default Database (NoSQL)',
  sqlDatabase: 'SQL / Finance Database',
  mobile: 'Mobile App Framework',
  aiAutomation: 'AI / Automation Stack',
};
const SettingsPage = () => {
  const { showToast, confirmDelete } = useToast();
  const [settings, setSettings] = useState({
    companyName: '',
    logo: '',
    address: '',
    email: '',
    phone: '',
    gstin: '',
    defaultGstRate: 18,
    upiId: '',
    rateCard: DEFAULT_RATES,
    techStackPreferences: DEFAULT_TECH_STACK,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await API.get('/settings');
        if (res.data) {
          setSettings({
            ...res.data,
            rateCard: { ...DEFAULT_RATES, ...(res.data.rateCard || {}) },
            techStackPreferences: {
              ...DEFAULT_TECH_STACK,
              ...(res.data.techStackPreferences || {}),
            },
          });
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleRateChange = (key, value) => {
    setSettings({
      ...settings,
      rateCard: { ...settings.rateCard, [key]: Number(value) || 0 },
    });
  };

  const handleTechStackChange = (key, value) => {
    setSettings({
      ...settings,
      techStackPreferences: { ...settings.techStackPreferences, [key]: value },
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return showToast('Logo size should be under 2MB');

    const reader = new FileReader();
    reader.onloadend = () => {
      setSettings({ ...settings, logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put('/settings', settings);
      showToast('Company settings, Tech Stack & Rate Card saved!');
    } catch (error) {
      console.error('Error saving settings:', error);
      showToast('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };
  

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Company Settings</h1>
        <p className="text-gray-600 mt-1">
          Configure agency branding, tax details, custom rates, and default tech stack.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Agency Profile */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Agency Profile & Branding</h2>
          <div className="space-y-6">
            <div className="flex items-center gap-6 pb-6 border-b border-gray-100">
              <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50">
                {settings.logo ? (
                  <img src={settings.logo} alt="Company Logo" className="w-full h-full object-contain p-1" />
                ) : (
                  <Building2 className="text-gray-400" size={32} />
                )}
              </div>
              <div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors text-sm">
                  <Upload size={16} /> Upload Company Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <p className="text-xs text-gray-500 mt-2">PNG or JPG (Max 2MB). Appears on all Quotations & Invoices.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Company / Agency Name" name="companyName" value={settings.companyName} onChange={handleChange} required />
              <Input label="Business Email" name="email" type="email" value={settings.email} onChange={handleChange} />
              <Input label="Phone Number" name="phone" value={settings.phone} onChange={handleChange} />
              <Input label="GSTIN (Optional)" name="gstin" value={settings.gstin} onChange={handleChange} />
              <Input label="Default GST Rate (%)" name="defaultGstRate" type="number" value={settings.defaultGstRate} onChange={handleChange} />
              <Input label="UPI ID (For Payment Reminders)" name="upiId" value={settings.upiId} onChange={handleChange} />
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-gray-700">Company Address</label>
              <textarea
                name="address"
                value={settings.address}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </Card>

        {/* 2. Recommended Tech Stack Preferences */}
        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Cpu size={20} className="text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-800">Recommended Tech Stack Preferences</h2>
          </div>
          <p className="text-xs text-gray-500 mb-5">
            The Quotation Engine automatically picks from your preferred stack based on the client&apos;s project requirement.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {Object.keys(TECH_STACK_LABELS).map((key) => (
              <Input
                key={key}
                label={TECH_STACK_LABELS[key]}
                type="text"
                value={settings.techStackPreferences?.[key] ?? DEFAULT_TECH_STACK[key]}
                onChange={(e) => handleTechStackChange(key, e.target.value)}
              />
            ))}
          </div>
        </Card>
        <AccountSecurityCard />
        {/* 3. Custom Rate Card */}
        <Card>
          <div className="flex items-center gap-2 mb-1">
            <IndianRupee size={20} className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Custom Rate Card (Base Prices in ₹)</h2>
          </div>
          <p className="text-xs text-gray-500 mb-5">
            The Quotation Engine uses these base prices automatically when generating estimates.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Object.keys(RATE_LABELS).map((key) => (
              <Input
                key={key}
                label={RATE_LABELS[key]}
                type="number"
                value={settings.rateCard?.[key] ?? DEFAULT_RATES[key]}
                onChange={(e) => handleRateChange(key, e.target.value)}
              />
            ))}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Settings, Stack & Rates'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;