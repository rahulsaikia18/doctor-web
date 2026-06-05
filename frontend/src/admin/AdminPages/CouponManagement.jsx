import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Edit2, CheckCircle, XCircle, Loader2, Search, Calendar } from 'lucide-react';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';
import toast from 'react-hot-toast';

const api = (path, method = 'GET', data) => {
  const token = localStorage.getItem('token');
  return axios({ method, url: `${AppUrl}/api/admin/coupons${path}`, data, headers: { Authorization: `Bearer ${token}` } });
};

const emptyForm = { code: '', discountPercentage: '', description: '', validUntil: '', maxUses: '', minOrderAmount: '', isActive: true };

export default function CouponManagement() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    try { const r = await api(''); setCoupons(r.data.coupons || []); }
    catch (e) { toast.error('Failed to load coupons'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) { await api(`/${editId}`, 'PUT', form); toast.success('Coupon updated!'); }
      else { await api('', 'POST', form); toast.success('Coupon created!'); }
      setShowForm(false); setForm(emptyForm); setEditId(null);
      fetchCoupons();
    } catch (e) { toast.error(e?.response?.data?.message || 'Failed to save coupon'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try { await api(`/${id}`, 'DELETE'); toast.success('Deleted'); fetchCoupons(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleEdit = (c) => {
    setForm({ code: c.code, discountPercentage: c.discountPercentage, description: c.description || '', validUntil: c.validUntil ? c.validUntil.split('T')[0] : '', maxUses: c.maxUses || '', minOrderAmount: c.minOrderAmount || 0, isActive: c.isActive });
    setEditId(c._id); setShowForm(true);
  };

  const filtered = coupons.filter(c => c.code.includes(search.toUpperCase()) || (c.description || '').toLowerCase().includes(search.toLowerCase()));

  const isExpired = (c) => c.validUntil && new Date(c.validUntil) < new Date();

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Tag className="h-6 w-6 text-blue-600" /> Coupon Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create and manage discount coupons</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md">
          <Plus className="h-4 w-4" /> New Coupon
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[{ label: 'Total Coupons', value: coupons.length, color: 'blue' }, { label: 'Active', value: coupons.filter(c => c.isActive && !isExpired(c)).length, color: 'green' }, { label: 'Expired/Inactive', value: coupons.filter(c => !c.isActive || isExpired(c)).length, color: 'red' }].map(s => (
          <div key={s.label} className={`bg-${s.color}-50 border border-${s.color}-200 rounded-2xl p-4`}>
            <p className={`text-${s.color}-600 text-sm font-semibold`}>{s.label}</p>
            <p className={`text-3xl font-bold text-${s.color}-700`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search coupons..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 text-blue-600 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16"><Tag className="h-12 w-12 text-gray-300 mx-auto mb-3" /><p className="text-gray-400 font-medium">No coupons found</p></div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Code', 'Discount', 'Valid Until', 'Max Uses', 'Min Order', 'Status', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(c => (
                <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg text-sm">{c.code}</span></td>
                  <td className="px-4 py-3"><span className="text-green-600 font-bold text-lg">{c.discountPercentage}%</span></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.validUntil ? new Date(c.validUntil).toLocaleDateString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.maxUses ? `${c.usedCount}/${c.maxUses}` : 'Unlimited'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.minOrderAmount ? `₹${c.minOrderAmount}` : '—'}</td>
                  <td className="px-4 py-3">
                    {isExpired(c) ? <span className="flex items-center gap-1 text-orange-500 text-xs font-bold"><XCircle className="h-3.5 w-3.5" />Expired</span>
                      : c.isActive ? <span className="flex items-center gap-1 text-green-600 text-xs font-bold"><CheckCircle className="h-3.5 w-3.5" />Active</span>
                      : <span className="flex items-center gap-1 text-gray-400 text-xs font-bold"><XCircle className="h-3.5 w-3.5" />Inactive</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(c._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-3xl px-6 py-4 flex justify-between items-center">
              <h2 className="text-white font-bold text-lg">{editId ? 'Edit' : 'Create'} Coupon</h2>
              <button onClick={() => setShowForm(false)} className="text-white/80 hover:text-white"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Coupon Code *</label>
                  <input required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="e.g. SAVE20" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Discount % *</label>
                  <input required type="number" min="1" max="100" value={form.discountPercentage} onChange={e => setForm(p => ({ ...p, discountPercentage: e.target.value }))} placeholder="10" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Valid Until *</label>
                  <input required type="date" value={form.validUntil} onChange={e => setForm(p => ({ ...p, validUntil: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Max Uses</label>
                  <input type="number" min="1" value={form.maxUses} onChange={e => setForm(p => ({ ...p, maxUses: e.target.value }))} placeholder="Unlimited" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Min Order (₹)</label>
                  <input type="number" min="0" value={form.minOrderAmount} onChange={e => setForm(p => ({ ...p, minOrderAmount: e.target.value }))} placeholder="0" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Optional description" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="active" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                  <label htmlFor="active" className="text-sm font-semibold text-gray-700">Active (visible to users)</label>
                </div>
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><CheckCircle className="h-4 w-4" /> {editId ? 'Update' : 'Create'} Coupon</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
