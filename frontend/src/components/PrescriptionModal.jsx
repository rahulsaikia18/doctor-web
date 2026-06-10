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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && close()}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 via-slate-900/80 to-purple-900/60 backdrop-blur-lg" onClick={close} />

      {/* Modal */}
      <div className="relative w-full max-w-lg animate-[fadeInScale_0.4s_ease-out] z-10">
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] overflow-hidden">
          {/* Glassmorphism gradient header */}
          <div className="relative bg-gradient-to-r from-blue-600/80 via-blue-500/70 to-indigo-600/80 backdrop-blur-md px-6 py-5 flex items-center justify-between border-b border-white/20 shadow-inner">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-white/40 blur-md rounded-xl"></div>
                <img src={logo} alt="Dupleix Diagnostic" className="relative h-12 w-12 object-contain rounded-xl shadow-lg ring-2 ring-white/40 bg-white" />
              </div>
              <div>
                <h2 className="text-white font-extrabold text-xl leading-tight drop-shadow-md">Upload Prescription</h2>
                <p className="text-blue-100 text-sm font-medium drop-shadow-sm">Dupleix Diagnostic Center</p>
              </div>
            </div>
            <button onClick={close} className="p-2.5 rounded-full bg-white/10 hover:bg-white/30 text-white transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 bg-white/5">
            {success ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <CheckCircle className="h-10 w-10 text-green-400" />
                </div>
                <h3 className="text-white font-bold text-xl mb-2">Prescription Uploaded!</h3>
                <p className="text-blue-100 text-sm mb-6">Our team will review it and contact you shortly.</p>
                <button onClick={close} className="px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-lg">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* File Upload Zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('prescUpload').click()}
                  className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${drag ? 'border-blue-400 bg-blue-500/20' : file ? 'border-green-400/60 bg-green-500/10' : 'border-white/30 bg-white/5 hover:border-blue-400/60 hover:bg-white/10'}`}
                >
                  <input id="prescUpload" type="file" className="hidden" accept="image/*,.pdf" onChange={e => handleFile(e.target.files[0])} />
                  {file ? (
                    <div className="flex items-center gap-3 p-4">
                      {preview ? (
                        <img src={preview} alt="preview" className="h-16 w-16 object-cover rounded-xl border border-white/20" />
                      ) : (
                        <div className="h-16 w-16 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                          <FileText className="h-8 w-8 text-blue-300" />
                        </div>
                      )}
                      <div>
                        <p className="text-white font-semibold text-sm truncate max-w-[220px]">{file.name}</p>
                        <p className="text-blue-200 text-xs">{(file.size / 1024).toFixed(1)} KB • Click to change</p>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-400 ml-auto flex-shrink-0" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                      <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-3 border border-blue-400/30">
                        <Upload className="h-7 w-7 text-blue-300" />
                      </div>
                      <p className="text-white font-semibold mb-1">Drop prescription here</p>
                      <p className="text-blue-200 text-sm">or click to browse • JPG, PNG, PDF</p>
                    </div>
                  )}
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-blue-100 text-xs font-semibold mb-1.5 ml-1">Your Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-300" />
                      <input
                        type="text"
                        placeholder="Full name"
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200/50 text-sm focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-blue-100 text-xs font-semibold mb-1.5 ml-1">Phone <span className="text-red-400">*</span></label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-300" />
                      <input
                        type="tel"
                        placeholder="+91 XXXXX XXXXX"
                        value={form.phone}
                        onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                        required
                        className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200/50 text-sm focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-blue-100 text-xs font-semibold mb-1.5 ml-1">Additional Notes</label>
                  <textarea
                    placeholder="Any specific tests or instructions..."
                    value={form.notes}
                    onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                    rows={2}
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200/50 text-sm focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><Loader2 className="h-5 w-5 animate-spin" /> Uploading...</>
                  ) : (
                    <><Upload className="h-5 w-5" /> Upload Prescription</>
                  )}
                </button>
                <p className="text-center text-blue-200/60 text-xs">We'll contact you within 1 hour to confirm your booking.</p>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
