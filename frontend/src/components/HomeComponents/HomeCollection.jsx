import React, { useState, useEffect } from 'react';
import { MapPin, ShieldCheck, CheckCircle, Clock, Calendar, User, Phone, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { API_BASE } from '../../lib/AppUrl';
import toast from 'react-hot-toast';
import LoginForm from '../LoginForm'; // Assuming this exists

function HomeCollection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { token, isAuthenticated, user } = useSelector((state) => state.auth);

  // Booking Form State
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    city: '',
    authorize: false
  });
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const cities = ['Select City', 'Delhi', 'Mumbai', 'Bangalore', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad'];

  useEffect(() => {
    if (user?.phoneNumber) {
      setFormData(prev => ({ ...prev, mobile: user.phoneNumber }));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else {
      const cleanedMobile = formData.mobile.replace('+91', '').trim();
      if (!/^\d{10}$/.test(cleanedMobile)) {
        newErrors.mobile = 'Please enter a valid 10-digit mobile number';
      }
    }
    if (!formData.city || formData.city === 'Select City') newErrors.city = 'Please select a city';
    if (!formData.authorize) newErrors.authorize = 'Please authorize to continue';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitted(true);
    try {
      await axios.post(
        `${API_BASE}/user/home-collection`,
        {
          name: formData.name,
          mobile: formData.mobile,
          city: formData.city,
          authorize: formData.authorize
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Request submitted! Our representative will contact you shortly.');
      setFormData({ name: '', mobile: user?.phoneNumber || '', city: '', authorize: false });
      setIsModalOpen(false);
    } catch (error) {
      console.error('Submission error:', error.response || error.message);
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitted(false);
    }
  };

  const handleBookClick = () => {
    setIsModalOpen(true);
  };

  return (
    <section className="py-16 bg-blue-50/50">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-12">
          
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1528] mb-4">
              Home Collection Services
            </h2>
            <p className="text-[#4A5568] text-lg md:text-xl leading-relaxed mb-8 max-w-2xl">
              Get your tests done from the comfort of your home. Our trained phlebotomists will visit you at your preferred time across all major cities in India.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8 mb-10">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <MapPin className="h-6 w-6 text-blue-500" strokeWidth={1.5} />
                </div>
                <span className="text-[#2D3748] font-medium text-[17px] leading-snug">Home collection across the country</span>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <ShieldCheck className="h-6 w-6 text-blue-500" strokeWidth={1.5} />
                </div>
                <span className="text-[#2D3748] font-medium text-[17px] leading-snug">Trained and certified phlebotomists</span>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <CheckCircle className="h-6 w-6 text-blue-500" strokeWidth={1.5} />
                </div>
                <span className="text-[#2D3748] font-medium text-[17px] leading-snug">Safe and hygienic sample collection</span>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <Clock className="h-6 w-6 text-blue-500" strokeWidth={1.5} />
                </div>
                <span className="text-[#2D3748] font-medium text-[17px] leading-snug">Timing - 7 AM to 11 AM & 3 PM to 7 PM</span>
              </div>
            </div>

            <button 
              onClick={handleBookClick}
              className="bg-[#0B1528] hover:bg-blue-900 text-white font-semibold text-lg py-4 px-10 rounded-xl transition-all shadow-md hover:shadow-xl transform hover:-translate-y-1"
            >
              Book Home Collection
            </button>
          </div>
        </div>
      </div>

      {/* Glassmorphism Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-md transition-opacity" 
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-white p-6 md:p-8 animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {!isAuthenticated ? (
              <div className="mt-2">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Login to Book</h3>
                <LoginForm onSuccess={() => {}} />
              </div>
            ) : (
              <div className="mt-2">
                <div className="mb-6">
                  <h3 className="text-2xl font-extrabold text-gray-900 mb-2">Book Collection</h3>
                  <div className="flex items-center text-blue-600 font-semibold bg-blue-50 w-fit px-3 py-1 rounded-full text-xs border border-blue-100">
                    <Calendar className="h-3.5 w-3.5 mr-1.5" />
                    <span>Quick & Easy Booking</span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                      Full Name *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 pl-11 rounded-xl bg-white border font-medium text-gray-900 ${
                          errors.name ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent transition-all shadow-sm`}
                        placeholder="Enter your full name"
                      />
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400" />
                    </div>
                    {errors.name && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.name}</p>}
                  </div>

                  {/* Mobile Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        disabled={true}
                        className={`w-full px-4 py-3 pl-11 rounded-xl border font-bold bg-gray-50 text-gray-700 cursor-not-allowed ${
                          errors.mobile ? 'border-red-400' : 'border-gray-200'
                        } transition-all shadow-sm`}
                        placeholder="10-digit mobile number"
                      />
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400" />
                    </div>
                    {errors.mobile && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.mobile}</p>}
                  </div>

                  {/* City Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                      City *
                    </label>
                    <div className="relative">
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 pl-11 rounded-xl appearance-none bg-white border font-medium text-gray-900 ${
                          errors.city ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent transition-all shadow-sm cursor-pointer`}
                      >
                        {cities.map((city, index) => (
                          <option key={index} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400" />
                    </div>
                    {errors.city && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.city}</p>}
                  </div>

                  {/* Authorization Checkbox */}
                  <div className="pt-2">
                    <div className={`p-3 rounded-xl border ${
                      errors.authorize ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50/50'
                    }`}>
                      <label className="flex items-start space-x-3 cursor-pointer group">
                        <div className="relative mt-0.5 flex-shrink-0">
                          <input
                            type="checkbox"
                            name="authorize"
                            checked={formData.authorize}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                              formData.authorize 
                                ? 'bg-blue-600 border-blue-600 shadow-sm' 
                                : 'border-gray-300 group-hover:border-blue-400 bg-white'
                            }`}
                          >
                            {formData.authorize && <CheckCircle className="h-3 w-3 text-white" />}
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-gray-600 leading-snug">
                          I authorize Dupleix Diagnostic Center to contact me via phone calls, email, SMS or WhatsApp.
                        </span>
                      </label>
                    </div>
                    {errors.authorize && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.authorize}</p>}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitted}
                      className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 ${
                        isSubmitted
                          ? 'bg-green-500 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 hover:-translate-y-0.5'
                      } text-white`}
                    >
                      {isSubmitted ? 'PROCESSING...' : 'BOOK APPOINTMENT'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default HomeCollection;