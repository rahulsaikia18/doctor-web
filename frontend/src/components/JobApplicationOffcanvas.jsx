import React, { useState, useEffect } from "react";
import { X, Upload } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import { AppUrl } from "../lib/AppUrl";

const JobApplicationOffcanvas = ({ isOpen, onClose, job }) => {
  const [formData, setFormData] = useState({
    legalName: "",
    email: "",
    jobProfile: "",
    totalExperience: "",
    currentOrganization: "",
    currentDesignation: "",
    noticePeriod: "",
    address: "",
  });
  const [cvFile, setCvFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (job) {
      setFormData((prev) => ({
        ...prev,
        jobProfile: job.title,
      }));
    }
  }, [job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        toast.error("Please upload a valid Doc, Docx or PDF file");
        e.target.value = null;
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        e.target.value = null;
        return;
      }
      setCvFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cvFile) {
      toast.error("Please upload your CV");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      data.append("jobId", job._id);
      data.append("cv", cvFile);

      const response = await axios.post(`${AppUrl}/api/public/jobs/apply`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        toast.success("Application submitted successfully!");
        onClose();
        // Reset form
        setFormData({
          legalName: "",
          email: "",
          jobProfile: job?.title || "",
          totalExperience: "",
          currentOrganization: "",
          currentDesignation: "",
          noticePeriod: "",
          address: "",
        });
        setCvFile(null);
      }
    } catch (error) {
      console.error("Application error:", error);
      toast.error(error.response?.data?.message || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden pointer-events-none">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/50 transition-opacity pointer-events-auto ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      
      {/* Top to Bottom Offcanvas Form */}
      <div className={`absolute top-0 left-0 right-0 max-w-3xl mx-auto w-full bg-white shadow-2xl transform transition-transform duration-500 ease-out flex flex-col rounded-b-3xl max-h-[90vh] pointer-events-auto ${isOpen ? "translate-y-0" : "-translate-y-full"}`}>
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-[#0A2540]">Apply Now</h2>
            <p className="text-gray-500 text-sm mt-1">Fill in your details for {job?.title}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Legal Name *</label>
              <input
                type="text"
                name="legalName"
                placeholder="John Doe"
                required
                value={formData.legalName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Job Profile</label>
              <input
                type="text"
                name="jobProfile"
                value={formData.jobProfile}
                readOnly
                className="w-full border border-gray-200 rounded-lg p-3 text-sm bg-gray-50 text-gray-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Experience (Years) *</label>
              <input
                type="number"
                name="totalExperience"
                placeholder="e.g. 2.5"
                required
                min="0"
                step="0.1"
                value={formData.totalExperience}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Organization *</label>
              <input
                type="text"
                name="currentOrganization"
                placeholder="Company Name"
                required
                value={formData.currentOrganization}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Designation *</label>
              <input
                type="text"
                name="currentDesignation"
                placeholder="e.g. Senior Developer"
                required
                value={formData.currentDesignation}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notice Period (Months) *</label>
              <input
                type="number"
                name="noticePeriod"
                placeholder="e.g. 1"
                required
                min="0"
                value={formData.noticePeriod}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea
                name="address"
                placeholder="Full address"
                rows="2"
                value={formData.address}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
              ></textarea>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload CV *</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center relative cursor-pointer hover:bg-gray-50 transition-colors group">
                <input
                  type="file"
                  name="cv"
                  accept=".pdf,.doc,.docx"
                  required
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <Upload className="w-10 h-10 text-gray-400 mb-3 group-hover:text-blue-500 transition-colors" />
                <p className="text-sm font-medium text-gray-700 text-center">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-500 mt-1 text-center">
                  Doc, Docx or PDF (max 10MB)
                </p>
                {cvFile && (
                  <div className="mt-4 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium truncate max-w-xs flex items-center shadow-sm">
                    {cvFile.name}
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 pt-4 border-t border-gray-100 mt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1e4066] hover:bg-[#153050] text-white font-bold py-3.5 px-4 rounded-xl transition duration-200 shadow-lg shadow-[#1e4066]/30 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    SUBMITTING...
                  </>
                ) : (
                  "SUBMIT APPLICATION"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #c1c1c1; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8; 
        }
      `}</style>
    </div>
  );
};

export default JobApplicationOffcanvas;
