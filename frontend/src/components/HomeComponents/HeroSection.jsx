import React, { useState, useEffect } from 'react';
import { Calendar, User, Phone, MapPin, CheckCircle, ShieldCheck, Clock, FileText } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { API_BASE } from '../../lib/AppUrl';
import toast from 'react-hot-toast';
import heroBg from '../../assets/hero.png'; // Added import for the hero background

function HeroSection() {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    city: '',
    authorize: false
  });
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  // Get token, isAuthenticated, and user from Redux
  const { token, isAuthenticated, user } = useSelector((state) => state.auth);

  const cities = [
    'Select City',
    'Delhi',
    'Mumbai',
    'Bangalore',
    'Kolkata',
    'Chennai',
    'Hyderabad',
    'Pune',
    'Ahmedabad'
  ];

  // Pre-fill mobile number from logged-in user when component mounts
  useEffect(() => {
    if (user?.phoneNumber) {
      setFormData(prev => ({ ...prev, mobile: user.phoneNumber }));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    // Only allow changes to fields that are not disabled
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
      // Remove +91 if present
      const cleanedMobile = formData.mobile.replace('+91', '').trim();

      if (!/^\d{10}$/.test(cleanedMobile)) {
        newErrors.mobile = 'Please enter a valid 10-digit mobile number';
      }
    }

    if (!formData.city || formData.city === 'Select City')
      newErrors.city = 'Please select a city';

    if (!formData.authorize)
      newErrors.authorize = 'Please authorize to continue';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitted(true);
    try {
      // Use the token from Redux
      await axios.post(
        `${API_BASE}/user/home-collection`,
        {
          name: formData.name,
          mobile: formData.mobile,
          city: formData.city,
          authorize: formData.authorize
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast.success('Request submitted! Our representative will contact you shortly.');
      setFormData({ name: '', mobile: user?.phoneNumber || '', city: '', authorize: false });
    } catch (error) {
      console.error('Submission error:', error.response || error.message);
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitted(false);
    }
  };

  return (
    <section 
      className="relative min-h-[95vh] lg:min-h-screen flex items-center pt-24 pb-12 lg:pt-32 lg:pb-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      {/* Dark/Gradient Overlay for readability and premium feel */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/80 to-blue-800/40 mix-blend-multiply"></div>
      {/* A subtle extra glass blur layer on the left side */}
      <div className="absolute inset-y-0 left-0 w-full lg:w-2/3 bg-blue-900/10 backdrop-blur-[2px]"></div>

      <div className="container mx-auto px-4 relative z-10 h-full">
        <div className="lg:flex lg:items-center lg:space-x-12 h-full">
          
          {/* Left Side - Text Content */}
          <div className="lg:w-[60%] mb-12 lg:mb-0 text-white pt-8 lg:pt-0">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-semibold mb-8 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-blue-300" />
              <span>Trusted Diagnostic Center in Eastern India</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight mb-6 drop-shadow-xl tracking-tight">
              Accurate Results,<br/>
              <span className="text-blue-300">Exceptional Care.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-blue-50 mb-10 max-w-xl drop-shadow-md font-medium leading-relaxed">
              Book top-quality lab tests and health packages from the comfort of your home. Experience fast, reliable, and secure digital health services.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-400/30 flex-shrink-0">
                   <Clock className="h-6 w-6 text-blue-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">Fast<br/>Reports</span>
               </div>
               
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center border border-green-400/30 flex-shrink-0">
                   <CheckCircle className="h-6 w-6 text-green-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">NABL<br/>Certified</span>
               </div>
               
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-400/30 flex-shrink-0">
                   <FileText className="h-6 w-6 text-purple-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">Digital<br/>Records</span>
               </div>
            </div>
          </div>

          {/* Right Side - Booking Form (Glassmorphism) */}
          <div className="lg:w-[40%] max-w-md mx-auto lg:ml-auto w-full">
            <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] shadow-[0_8px_40px_rgba(0,0,0,0.2)] border border-white/50 p-6 lg:p-8 relative overflow-hidden">
              {/* Decorative top gradient line */}
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600"></div>
              
              <div className="mb-6 mt-2">
                <h3 className="text-2xl font-extrabold text-gray-900 mb-2 tracking-tight">Home Collection</h3>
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
                      className={`w-full px-4 py-3 pl-11 rounded-xl bg-white/90 border font-medium text-gray-900 ${
                        errors.name ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 shadow-sm`}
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
                      className={`w-full px-4 py-3 pl-11 rounded-xl border font-bold bg-gray-100/80 text-gray-700 cursor-not-allowed ${
                        errors.mobile ? 'border-red-400' : 'border-gray-200'
                      } transition-all duration-200 shadow-sm`}
                      placeholder="10-digit mobile number"
                      maxLength="10"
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
                      className={`w-full px-4 py-3 pl-11 rounded-xl appearance-none bg-white/90 border font-medium text-gray-900 ${
                        errors.city ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 shadow-sm cursor-pointer`}
                    >
                      {cities.map((city, index) => (
                        <option key={index} value={city} className="font-medium">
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
                    errors.authorize ? 'border-red-300 bg-red-50/80' : 'border-gray-200 bg-white/50'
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
                              ? 'bg-blue-600 border-blue-600 shadow-sm shadow-blue-500/40' 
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
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitted}
                    className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 ${
                      isSubmitted
                        ? 'bg-green-500 cursor-not-allowed shadow-none'
                        : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-0.5'
                    } text-white`}
                  >
                    {isSubmitted ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>PROCESSING...</span>
                      </div>
                    ) : (
                      'BOOK APPOINTMENT'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;