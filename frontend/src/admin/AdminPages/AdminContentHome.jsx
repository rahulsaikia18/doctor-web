import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, Home, Eye, Percent, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';

const AdminContentHome = () => {
  const [settings, setSettings] = useState({
    heroBannerText: 'Book Online to Avail Flat 10% OFF Now',
    trustedCertifiedText: 'Trusted & Certified',
  });

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${AppUrl}/api/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success && res.data.data) {
        setSettings(prev => ({ ...prev, ...res.data.data }));
      }
    } catch (error) {
      console.error('Error fetching home content settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const update = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${AppUrl}/api/admin/settings/multiple`,
        {
          heroBannerText: settings.heroBannerText,
          trustedCertifiedText: settings.trustedCertifiedText,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Home Content saved successfully!');
    } catch (error) {
      toast.error('Failed to save home content');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Home Content</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage the dynamic text displayed on the public Home page
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-sm"
        >
          {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Hero Section Card */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
            <Home size={16} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-800">Hero Section</h2>
            <p className="text-xs text-gray-500">Content shown in the top banner of the homepage</p>
          </div>
        </div>
        <div className="p-6 space-y-6">
          {/* Hero Banner Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hero Banner Text
            </label>
            <p className="text-xs text-gray-400 mb-2">
              The promotional text shown in the blue card on the hero slider (e.g., discount offers)
            </p>
            <input
              type="text"
              value={settings.heroBannerText || ''}
              onChange={e => update('heroBannerText', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Book Online to Avail Flat 10% OFF Now"
            />
            {/* Live preview */}
            <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-blue-900 to-blue-700 flex items-center gap-3 max-w-xs">
              <div className="w-9 h-9 rounded-full bg-blue-500/40 flex items-center justify-center border border-blue-400/50 flex-shrink-0 text-white font-black text-lg">
                <Percent size={16} />
              </div>
              <div>
                <p className="text-white font-bold text-xs leading-snug">
                  {settings.heroBannerText || 'Book Online to Avail Flat 10% OFF Now'}
                </p>
                <hr className="border-white/20 my-1" />
                <p className="text-blue-200 text-[10px]">Coupon Auto Applied on checkout</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
              <Eye size={11} /> Live preview above
            </p>
          </div>

          {/* Trusted & Certified Text */}
          {/* <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              "Trusted & Certified" Section Heading
            </label>
            <p className="text-xs text-gray-400 mb-2">
              The heading of the certifications/credentials section below the hero
            </p>
            <input
              type="text"
              value={settings.trustedCertifiedText || ''}
              onChange={e => update('trustedCertifiedText', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Trusted & Certified"
            /> */}
            {/* Live preview */}
            {/* <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl">
              <ShieldCheck size={16} className="text-blue-500 flex-shrink-0" />
              <span className="text-gray-800 font-extrabold text-sm">
                {settings.trustedCertifiedText || 'Trusted & Certified'}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
              <Eye size={11} /> Live preview above
            </p>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default AdminContentHome;
