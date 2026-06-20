import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Edit2, CheckCircle, XCircle, Loader2, Phone, Mail, Clock } from 'lucide-react';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';
import toast from 'react-hot-toast';

const api = (path, method = 'GET', data) => {
  const token = localStorage.getItem('token');
  return axios({ method, url: `${AppUrl}/api/admin/branches${path}`, data, headers: { Authorization: `Bearer ${token}` } });
};

const empty = { name: '', location: '', address: '', city: '', state: '', pincode: '', contactNumber: '', email: '', timing: '7:00 AM – 8:00 PM', isActive: true };

export default function BranchManagement() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchBranches(); }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try { const r = await api(''); setBranches(r.data.branches || []); }
    catch { toast.error('Failed to load branches'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editId) { await api(`/${editId}`, 'PUT', form); toast.success('Branch updated!'); }
      else { await api('', 'POST', form); toast.success('Branch created!'); }
      setShowForm(false); setForm(empty); setEditId(null); fetchBranches();
    } catch (e) { toast.error(e?.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this branch?')) return;
    try { await api(`/${id}`, 'DELETE'); toast.success('Deleted'); fetchBranches(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleEdit = (b) => { setForm({ name: b.name, location: b.location, address: b.address || '', city: b.city || '', state: b.state || '', pincode: b.pincode || '', contactNumber: b.contactNumber, email: b.email || '', timing: b.timing || '', isActive: b.isActive }); setEditId(b._id); setShowForm(true); };

  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><MapPin className="h-6 w-6 text-blue-600" /> Branch Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your diagnostic center locations</p>
        </div>
        <button onClick={() => { setForm(empty); setEditId(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md">
          <Plus className="h-4 w-4" /> Add Branch
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <p className="text-blue-600 text-sm font-semibold">Total Branches</p>
          <p className="text-3xl font-bold text-blue-700">{branches.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <p className="text-green-600 text-sm font-semibold">Active</p>
          <p className="text-3xl font-bold text-green-700">{branches.filter(b => b.isActive).length}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <p className="text-red-600 text-sm font-semibold">Inactive</p>
          <p className="text-3xl font-bold text-red-700">{branches.filter(b => !b.isActive).length}</p>
        </div>
      </div>

      {/* Branch Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-10 w-10 text-blue-600 animate-spin" /></div>
      ) : branches.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-400 mb-2">No branches yet</h3>
          <p className="text-gray-400 mb-6">Add your first diagnostic center branch</p>
          <button onClick={() => setShowForm(true)} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">Add First Branch</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {branches.map(b => (
            <div key={b._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
              <div className={`h-1.5 ${b.isActive ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gray-300'}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg leading-tight">{b.name}</h3>
                    <p className="text-blue-600 text-sm font-semibold">{b.city}{b.state ? `, ${b.state}` : ''}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {b.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="space-y-2 mb-4">
                  {b.address && <p className="text-gray-500 text-sm flex items-start gap-2"><MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-gray-400" />{b.address}{b.pincode ? ` – ${b.pincode}` : ''}</p>}
                  <p className="text-gray-600 text-sm flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-gray-400" />{b.contactNumber}</p>
                  {b.email && <p className="text-gray-600 text-sm flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-gray-400" />{b.email}</p>}
                  {b.timing && <p className="text-gray-600 text-sm flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-gray-400" />{b.timing}</p>}
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-50">
                  <button onClick={() => handleEdit(b)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl text-sm font-semibold transition-colors">
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(b._id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl text-sm font-semibold transition-colors">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-3xl px-6 py-4 flex items-center justify-between">
              <h2 className="text-white font-bold text-lg">{editId ? 'Edit' : 'Add'} Branch</h2>
              <button onClick={() => setShowForm(false)} className="text-white/80 hover:text-white"><XCircle className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Branch Name *</label>
                  <input required value={form.name} onChange={f('name')} placeholder="e.g. Guwahati Main Branch" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location / Area *</label>
                  <input required value={form.location} onChange={f('location')} placeholder="e.g. Zoo Road, Guwahati" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Full Address</label>
                  <textarea value={form.address} onChange={f('address')} placeholder="Street address" rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                  <input value={form.city} onChange={f('city')} placeholder="City" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
                  <input value={form.state} onChange={f('state')} placeholder="State" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Pincode</label>
                  <input value={form.pincode} onChange={f('pincode')} placeholder="PIN" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Contact Number *</label>
                  <input required value={form.contactNumber} onChange={f('contactNumber')} placeholder="+91 XXXXX XXXXX" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={f('email')} placeholder="branch@example.com" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Timing</label>
                  <input value={form.timing} onChange={f('timing')} placeholder="7:00 AM – 8:00 PM" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="branchActive" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                  <label htmlFor="branchActive" className="text-sm font-semibold text-gray-700">Active (visible on website)</label>
                </div>
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><CheckCircle className="h-4 w-4" /> {editId ? 'Update' : 'Create'} Branch</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}