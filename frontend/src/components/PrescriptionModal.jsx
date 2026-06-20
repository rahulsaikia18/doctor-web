import React, { useState } from 'react';
import { X, Upload, FileText, Phone, User, CheckCircle, Loader2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { togglePrescriptionModal } from '../redux/slices/uiSlice';
import axios from 'axios';
import { AppUrl } from '../lib/AppUrl';
import logo from '../assets/logo.jpg';
import toast from 'react-hot-toast';

export default function PrescriptionModal() {
  const dispatch = useDispatch();
  const open = useSelector(s => s.ui.prescriptionModalOpen);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [drag, setDrag] = useState(false);

  if (!open) return null;

  const close = () => {
    dispatch(togglePrescriptionModal(false));
    setTimeout(() => { setSuccess(false); setFile(null); setPreview(null); setForm({ name: '', phone: '', notes: '' }); }, 300);
  };

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = e => setPreview(e.target.result);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please upload your prescription'); return; }
    if (!form.phone) { toast.error('Phone number is required'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('prescription', file);
      fd.append('name', form.name);
      fd.append('phoneNumber', form.phone);
      fd.append('notes', form.notes);
      await axios.post(`${AppUrl}/api/public/prescriptions`, fd);
      setSuccess(true);
      toast.success('Prescription uploaded successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-Centre justify-Centre p-4 overflow-y-auto" onClick={e => e.target === e.currentTarget && close()}>
      {/* Dimmed Backdrop */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={close} />

      {/* Modal Content - Pure White Theme */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-[fadeInScale_0.3s_ease-out] z-10 my-8">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-6 py-5 flex items-Centre justify-between">
          <div className="flex items-Centre gap-4">
            <div className="relative shrink-0">
              <img src={logo} alt="Dupleix Diagnostic" className="h-12 w-12 object-contain rounded-xl shadow-sm border border-gray-100 p-1 bg-white" />
            </div>
            <div>
              <h2 className="text-gray-900 font-extrabold text-xl leading-tight">Upload Prescription</h2>
              <p className="text-gray-500 text-sm font-medium">Dupleix Diagnostic Centre</p>
            </div>
          </div>
          <button onClick={close} className="p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors border border-gray-100 shrink-0">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="text-Centre py-8">
              <div className="w-20 h-20 bg-green-50 border border-green-100 rounded-full flex items-Centre justify-Centre mx-auto mb-4">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h3 className="text-gray-900 font-bold text-xl mb-2">Prescription Uploaded!</h3>
              <p className="text-gray-500 text-sm mb-6">Our team will review it and contact you shortly.</p>
              <button onClick={close} className="px-8 py-3 bg-[#1e4066] hover:bg-[#153050] text-white font-semibold rounded-xl transition-colors shadow-md">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* File Upload Zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('prescUpload').click()}
                className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${drag ? 'border-blue-400 bg-blue-50' : file ? 'border-green-400 bg-green-50' : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50'}`}
              >
                <input id="prescUpload" type="file" className="hidden" accept="image/*,.pdf" onChange={e => handleFile(e.target.files[0])} />
                {file ? (
                  <div className="flex items-Centre gap-4 p-5">
                    {preview ? (
                      <img src={preview} alt="preview" className="h-16 w-16 object-cover rounded-xl border border-gray-200 shadow-sm" />
                    ) : (
                      <div className="h-16 w-16 bg-white rounded-xl shadow-sm border border-gray-200 flex items-Centre justify-Centre">
                        <FileText className="h-8 w-8 text-blue-500" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-semibold text-sm truncate">{file.name}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{(file.size / 1024).toFixed(1)} KB • Click to change</p>
                    </div>
                    <CheckCircle className="h-6 w-6 text-green-500 shrink-0" />
                  </div>
                ) : (
                  <div className="flex flex-col items-Centre justify-Centre py-8 px-4 text-Centre">
                    <div className="w-14 h-14 bg-white shadow-sm border border-gray-200 rounded-2xl flex items-Centre justify-Centre mb-3">
                      <Upload className="h-6 w-6 text-blue-600" />
                    </div>
                    <p className="text-gray-700 font-semibold mb-1">Drop prescription here</p>
                    <p className="text-gray-500 text-sm">or click to browse • JPG, PNG, PDF</p>
                  </div>
                )}
              </div>

              {/* Form fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-xs font-bold mb-1.5 ml-1 uppercase tracking-wide">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Full name"
                      value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 text-xs font-bold mb-1.5 ml-1 uppercase tracking-wide">Phone <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 text-xs font-bold mb-1.5 ml-1 uppercase tracking-wide">Additional Notes</label>
                <textarea
                  placeholder="Any specific tests or instructions..."
                  value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#1e4066] hover:bg-[#153050] disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-[#1e4066]/20 transition-all flex items-Centre justify-Centre gap-2 mt-2"
              >
                {loading ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="h-5 w-5" /> Upload Prescription</>
                )}
              </button>
              <p className="text-Centre text-gray-500 text-xs font-medium">We'll contact you within 1 hour to confirm your booking.</p>
            </form>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
