import React, { useState, useEffect } from 'react';
import { Settings, Bell, Shield, Globe, Palette, Save, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';

const SettingsSection = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
    <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
      <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
        <Icon size={16} className="text-blue-600" />
      </div>
      <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
    </div>
    <div className="p-6 space-y-5">{children}</div>
  </div>
);

const ToggleSwitch = ({ label, description, checked, onChange }) => (
  <div className="flex items-start justify-between gap-4">
    <div>
      <p className="text-sm font-medium text-gray-800">{label}</p>
      {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        checked ? 'bg-blue-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    // Notifications
    emailNotifications: true,
    orderAlerts: true,
    newUserAlerts: false,
    reportAlerts: true,

    // Security
    twoFactorAuth: false,
    sessionTimeout: '60',
    loginAlerts: true,

    // Site
    maintenanceMode: false,
    siteName: 'Dupleix Diagnostics',
    supportEmail: 'dupleixdiagnostics@gmail.com',
    supportPhone: '+91-234-567-890',

    // Payments
    cashfreeMode: 'sandbox',
    currency: 'INR',
    taxRate: '18',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${AppUrl}/api/admin/settings`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success && res.data.data) {
        setSettings(prev => ({ ...prev, ...res.data.data }));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const update = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${AppUrl}/api/admin/settings/multiple`, settings, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your admin panel preferences and configuration</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-sm"
        >
          {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* General */}
      <SettingsSection title="General" icon={Globe}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Site Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={e => update('siteName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={e => update('supportEmail', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Support Phone</label>
            <input
              type="text"
              value={settings.supportPhone}
              onChange={e => update('supportPhone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="pt-4 border-t border-gray-100">
            <ToggleSwitch
              label="Maintenance Mode"
              description="Temporarily disable the site for maintenance. Users will see a maintenance page."
              checked={settings.maintenanceMode}
              onChange={v => update('maintenanceMode', v)}
            />
          </div>
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection title="Notifications" icon={Bell}>
        <div className="space-y-4">
          <ToggleSwitch
            label="Email Notifications"
            description="Receive email alerts for important events"
            checked={settings.emailNotifications}
            onChange={v => update('emailNotifications', v)}
          />
          <div className="border-t border-gray-100 pt-4 space-y-4">
            <ToggleSwitch
              label="New Order Alerts"
              description="Get notified when a new order is placed"
              checked={settings.orderAlerts}
              onChange={v => update('orderAlerts', v)}
            />
            <ToggleSwitch
              label="New User Alerts"
              description="Get notified when a new user registers"
              checked={settings.newUserAlerts}
              onChange={v => update('newUserAlerts', v)}
            />
            <ToggleSwitch
              label="Report Upload Alerts"
              description="Get notified when a report is uploaded"
              checked={settings.reportAlerts}
              onChange={v => update('reportAlerts', v)}
            />
          </div>
        </div>
      </SettingsSection>

      {/* Security */}
      <SettingsSection title="Security" icon={Shield}>
        <div className="space-y-4">
          <ToggleSwitch
            label="Login Alerts"
            description="Receive an alert on new admin login"
            checked={settings.loginAlerts}
            onChange={v => update('loginAlerts', v)}
          />
          <div className="border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Session Timeout (minutes)</label>
            <select
              value={settings.sessionTimeout}
              onChange={e => update('sessionTimeout', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="480">8 hours</option>
              <option value="0">Never</option>
            </select>
          </div>
        </div>
      </SettingsSection>

      {/* Payment */}
      <SettingsSection title="Payment Gateway" icon={Palette}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Cashfree Mode</label>
            <select
              value={settings.cashfreeMode}
              onChange={e => update('cashfreeMode', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="sandbox">Sandbox (Testing)</option>
              <option value="production">Production (Live)</option>
            </select>
            {settings.cashfreeMode === 'production' && (
              <p className="text-xs text-amber-600 mt-1.5 font-medium">⚠️ Live payments will be processed in production mode.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
            <select
              value={settings.currency}
              onChange={e => update('currency', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="INR">INR — Indian Rupee</option>
              <option value="USD">USD — US Dollar</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tax Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={settings.taxRate}
              onChange={e => update('taxRate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </SettingsSection>
    </div>
  );
};

export default AdminSettings;
