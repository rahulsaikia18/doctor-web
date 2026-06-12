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
    <>
      {/* Blurred Backdrop */}
      <div 
        className={`fixed inset-0 bg-white/40 backdrop-blur-md z-[9998] transition-all duration-500 ease-out ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      
      {/* Sliding Form */}
      <div className={`fixed inset-y-0 right-0 max-w-md w-full h-full bg-white shadow-[0_0_50px_rgba(0,0,0,0.15)] z-[9999] transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Apply Now</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Work with us</h3>
            <p className="text-gray-500 text-sm">Fill in your details and know about the current job openings.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                name="legalName"
                placeholder="Your Legal Name *"
                required
                value={formData.legalName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="email"
                name="email"
                placeholder="Your Email Address"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="text"
                name="jobProfile"
                placeholder="Select Job Profile"
                value={formData.jobProfile}
                readOnly
                className="w-full border border-gray-300 rounded p-3 text-sm bg-gray-50 text-gray-600 focus:outline-none"
              />
            </div>

            <div>
              <input
                type="number"
                name="totalExperience"
                placeholder="Total Experience (in Years) *"
                required
                min="0"
                step="0.1"
                value={formData.totalExperience}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="text"
                name="currentOrganization"
                placeholder="Current Organization *"
                required
                value={formData.currentOrganization}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="text"
                name="currentDesignation"
                placeholder="Current Designation *"
                required
                value={formData.currentDesignation}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <input
                type="number"
                name="noticePeriod"
                placeholder="Notice Period (in Months) *"
                required
                min="0"
                value={formData.noticePeriod}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <textarea
                name="address"
                placeholder="Address"
                rows="2"
                value={formData.address}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              ></textarea>
            </div>

            <div className="border border-gray-300 rounded p-6 flex flex-col items-center justify-center relative cursor-pointer hover:bg-gray-50">
              <input
                type="file"
                name="cv"
                accept=".pdf,.doc,.docx"
                required
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 text-center">
                Upload CV (Doc, Docx and PDF format only) *
              </p>
              {cvFile && (
                <p className="text-xs text-blue-600 mt-2 truncate w-full text-center px-4">
                  {cvFile.name}
                </p>
              )}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1e4066] hover:bg-[#153050] text-white font-bold py-3 px-4 rounded transition duration-200"
              >
                {loading ? "SUBMITTING..." : "SUBMIT"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default JobApplicationOffcanvas;
