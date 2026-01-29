import React, { useState } from 'react';
import { 
  Upload, 
  FileText, 
  Image, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle,
  AlertCircle,
  X,
  Shield,
  MessageSquare
} from 'lucide-react';
import Layout from '../../Layout/Layout';

function Prescription() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    city: '',
    file: null,
    termsAccepted: false
  });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  // Supported file types
  const allowedFileTypes = ['.doc', '.docx', '.pdf', '.jpeg', '.jpg', '.png'];
  const maxFileSize = 5 * 1024 * 1024; // 5MB in bytes

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Validate file type
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedFileTypes.includes(fileExtension)) {
        setErrors(prev => ({ ...prev, file: 'Invalid file type. Please upload .doc, .pdf, .jpeg, .jpg, or .png files.' }));
        return;
      }
      
      // Validate file size
      if (file.size > maxFileSize) {
        setErrors(prev => ({ ...prev, file: 'File size exceeds 5MB limit.' }));
        return;
      }
      
      setUploadedFile(file);
      setFormData(prev => ({ ...prev, file: file }));
      
      // Clear any file errors
      if (errors.file) {
        setErrors(prev => ({ ...prev, file: '' }));
      }
    }
  };

  // Handle file removal
  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFormData(prev => ({ ...prev, file: null }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.mobile.trim()) newErrors.mobile = 'Mobile number is required';
    else if (!/^\d{10}$/.test(formData.mobile)) newErrors.mobile = 'Mobile number must be 10 digits';
    
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.file) newErrors.file = 'Please upload a prescription file';
    if (!formData.termsAccepted) newErrors.termsAccepted = 'You must accept the terms';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      // Simulate API call
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitSuccess(true);
        
        // Reset form after success
        setTimeout(() => {
          setFormData({
            name: '',
            email: '',
            mobile: '',
            city: '',
            file: null,
            termsAccepted: false
          });
          setUploadedFile(null);
          setSubmitSuccess(false);
        }, 3000);
      }, 2000);
    }
  };

  // Get file icon based on type
  const getFileIcon = (fileName) => {
    if (!fileName) return <FileText size={24} className="text-gray-400" />;
    
    const ext = fileName.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return <FileText size={24} className="text-red-500" />;
    if (['jpg', 'jpeg', 'png'].includes(ext)) return <Image size={24} className="text-blue-500" />;
    if (['doc', 'docx'].includes(ext)) return <FileText size={24} className="text-blue-600" />;
    return <FileText size={24} className="text-gray-400" />;
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
    else return (bytes / 1048576).toFixed(2) + ' MB';
  };

  return (
    <Layout>
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Success Message */}
        {submitSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <CheckCircle size={24} className="text-green-600 mr-3" />
              <div>
                <h3 className="font-semibold text-green-800">Prescription Uploaded Successfully!</h3>
                <p className="text-green-700 text-sm mt-1">
                  Our team will review your prescription and call you shortly to book tests.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Information */}
          <div className="bg-white rounded-2xl p-8 shadow-xl">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                <Upload size={32} className="text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-3">Upload Prescription</h1>
              <p className="text-gray-600 text-lg">
                Not sure which tests to take? Share your prescription with us and our team will call you to book tests for you.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-6 mb-8">
              <div className="flex items-start">
                <div className="bg-green-100 p-2 rounded-lg mr-4">
                  <CheckCircle size={20} className="text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Expert Review</h3>
                  <p className="text-gray-600">Our medical experts review your prescription for appropriate test recommendations.</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-lg mr-4">
                  <MessageSquare size={20} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Personalized Guidance</h3>
                  <p className="text-gray-600">Get a personalized call from our team to understand your requirements.</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-purple-100 p-2 rounded-lg mr-4">
                  <Shield size={20} className="text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Secure & Confidential</h3>
                  <p className="text-gray-600">Your medical information is kept secure and confidential.</p>
                </div>
              </div>
            </div>

            {/* Support Info */}
            <div className="bg-blue-50 rounded-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-2">Need Assistance?</h3>
              <p className="text-gray-600 mb-3">Our support team is here to help you 24/7</p>
              <div className="flex items-center text-blue-600">
                <Phone size={18} className="mr-2" />
                <span className="font-medium">+1 (800) 123-4567</span>
              </div>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="bg-white rounded-2xl p-8 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center">
                    <User size={16} className="mr-2 text-gray-500" />
                    Name *
                  </div>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center">
                    <Mail size={16} className="mr-2 text-gray-500" />
                    Email *
                  </div>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Enter your email address"
                />
                {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
              </div>

              {/* Mobile Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center">
                    <Phone size={16} className="mr-2 text-gray-500" />
                    Mobile number *
                  </div>
                </label>
                <div className="flex">
                  <div className="flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50">
                    <span className="text-gray-600">+1</span>
                  </div>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    className={`flex-1 px-4 py-3 border ${errors.mobile ? 'border-red-500' : 'border-gray-300'} rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Enter your mobile number"
                    maxLength="10"
                  />
                </div>
                {errors.mobile && <p className="text-red-600 text-sm mt-1">{errors.mobile}</p>}
              </div>
                    
              {/* City Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2 text-gray-500" />
                    City *
                  </div>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border ${errors.city ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  placeholder="Enter your city"
                />
                {errors.city && <p className="text-red-600 text-sm mt-1">{errors.city}</p>}
              </div>

              {/* File Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Prescription *
                </label>
                
                {uploadedFile ? (
                  <div className="border-2 border-dashed border-green-300 bg-green-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {getFileIcon(uploadedFile.name)}
                        <div className="ml-3">
                          <p className="font-medium text-gray-800">{uploadedFile.name}</p>
                          <p className="text-sm text-gray-600">{formatFileSize(uploadedFile.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center">
                          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                            <Upload size={28} className="text-blue-600" />
                          </div>
                          <p className="text-gray-700 font-medium mb-1">Click to upload or drag and drop</p>
                          <p className="text-sm text-gray-500">No file chosen</p>
                          <p className="text-xs text-gray-500 mt-2">
                            Document should be in .doc, .pdf, .jpeg, .jpg, .png format
                          </p>
                        </div>
                        <input
                          id="file-upload"
                          type="file"
                          onChange={handleFileChange}
                          className="hidden"
                          accept=".doc,.docx,.pdf,.jpeg,.jpg,.png"
                        />
                      </label>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      <AlertCircle size={16} className="inline mr-1" />
                      Document size should be less than 5MB.
                    </p>
                  </>
                )}
                
                {errors.file && <p className="text-red-600 text-sm mt-2">{errors.file}</p>}
              </div>

              {/* Terms Checkbox */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="termsAccepted"
                    name="termsAccepted"
                    checked={formData.termsAccepted}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-blue-600 border-gray-300 rounded mt-1"
                  />
                  <label htmlFor="termsAccepted" className="ml-3 text-gray-700">
                    <span className="font-medium">I authorize Pathkind Labs and its affiliates/ representatives to contact me via phone calls, email, RCS, SMS or WhatsApp.</span>
                    <p className="text-sm text-gray-600 mt-2">
                      By continuing, you agree to Pathkind Terms of Use and Privacy Policy.
                    </p>
                  </label>
                </div>
                {errors.termsAccepted && <p className="text-red-600 text-sm mt-2">{errors.termsAccepted}</p>}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-colors ${
                  isSubmitting 
                    ? 'bg-blue-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  'Upload Prescription'
                )}
              </button>

              {/* Security Note */}
              <div className="text-center pt-4 border-t border-gray-200">
                <div className="flex items-center justify-center text-gray-500 text-sm">
                  <Shield size={14} className="mr-2" />
                  Your information is protected with 256-bit SSL encryption
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="mt-8 bg-white rounded-2xl p-8 shadow-xl">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Upload Prescription</h3>
              <p className="text-gray-600">Upload a clear image or document of your prescription</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Expert Review</h3>
              <p className="text-gray-600">Our medical team reviews your prescription</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Get Call Back</h3>
              <p className="text-gray-600">We call you to discuss and book your tests</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
}

export default Prescription;