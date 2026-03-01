import React, { useState, useEffect } from 'react';
import { Calendar, User, Phone, MapPin, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import banner from "./img/banner1.png";
import axios from 'axios';
import { API_BASE } from '../../lib/AppUrl';
import toast from 'react-hot-toast';

function HeroSection() {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    city: '',
    authorize: false
  });
  const [currentSlide, setCurrentSlide] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  // Get token, isAuthenticated, and user from Redux
  const { token, isAuthenticated, user } = useSelector((state) => state.auth);

  const images = [banner, banner];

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

  // Auto slide images every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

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
    // Mobile validation is optional now because it's pre-filled and disabled
    // but we still check if it's empty (just in case)
    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Please enter a valid 10-digit mobile number';
    }
    if (!formData.city || formData.city === 'Select City') newErrors.city = 'Please select a city';
    if (!formData.authorize) newErrors.authorize = 'Please authorize to continue';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted");

    // Redirect to login if not authenticated (should never happen if user is already logged in)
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
    <section className="relative bg-gradient-to-br from-blue-50 to-white py-6 md:py-10">
      <div className="container mx-auto px-4">
        <div className="lg:flex lg:space-x-6">
          {/* Left Side - Image Slider (70%) */}
          <div className="lg:w-[70%] mb-6 lg:mb-0">
            <div className="relative rounded-2xl overflow-hidden shadow-xl h-[300px] lg:h-[380px]">
              {images.map((img, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    index === currentSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Dupleix Diagnostic Center ${index + 1}`}
                    className="w-full h-full object-scale-down"
                  />
                </div>
              ))}
              {/* Slide Indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentSlide ? 'bg-blue-600 w-6' : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Side - Booking Form (30%) */}
          <div className="lg:w-[30%]">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 h-[300px] lg:h-[380px] flex flex-col">
              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Schedule Home Collection</h3>
                  <div className="flex items-center text-blue-600">
                    <Calendar className="h-3 w-3 mr-1" />
                    <span className="text-xs font-medium">Quick & Easy Booking</span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-3">
                  {/* Name Field */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <div className="flex items-center">
                        <User className="h-3 w-3 text-blue-600 mr-1" />
                        <span>Name *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 pl-9 rounded-lg border text-sm ${
                          errors.name ? 'border-red-300' : 'border-gray-300'
                        } focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200`}
                        placeholder="Enter your full name"
                      />
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                  </div>

                  {/* Mobile Field - Disabled and Pre-filled */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <div className="flex items-center">
                        <Phone className="h-3 w-3 text-blue-600 mr-1" />
                        <span>Mobile *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        disabled={true} // Disable editing
                        className={`w-full px-3 py-2 pl-9 rounded-lg border text-sm bg-gray-100 cursor-not-allowed ${
                          errors.mobile ? 'border-red-300' : 'border-gray-300'
                        } focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200`}
                        placeholder="10-digit mobile number"
                        maxLength="10"
                      />
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>}
                  </div>

                  {/* City Field */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 text-blue-600 mr-1" />
                        <span>City *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 pl-9 rounded-lg appearance-none border text-sm ${
                          errors.city ? 'border-red-300' : 'border-gray-300'
                        } focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white`}
                      >
                        {cities.map((city, index) => (
                          <option key={index} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
                  </div>

                  {/* Authorization Checkbox */}
                  <div className="flex-1 flex flex-col justify-end">
                    <div
                      className={`p-2 rounded-lg border ${
                        errors.authorize ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <label className="flex items-start space-x-2 cursor-pointer">
                        <div className="relative mt-0.5 flex-shrink-0">
                          <input
                            type="checkbox"
                            name="authorize"
                            checked={formData.authorize}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <div
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                              formData.authorize ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                            }`}
                          >
                            {formData.authorize && <CheckCircle className="h-2.5 w-2.5 text-white" />}
                          </div>
                        </div>
                        <span className="text-xs text-gray-700 leading-tight">
                          I authorize Dupleix Diagnostic Center and its affiliates/ representatives to contact me via
                          phone calls, email, RCS, SMS or WhatsApp.
                        </span>
                      </label>
                    </div>
                    {errors.authorize && <p className="mt-1 text-xs text-red-600">{errors.authorize}</p>}
                  </div>

                  {/* Submit Button */}
                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitted}
                      className={`w-full py-2 rounded-lg font-semibold text-sm transition-all duration-300 ${
                        isSubmitted
                          ? 'bg-green-600 cursor-not-allowed'
                          : 'bg-blue-700 hover:bg-blue-800'
                      } shadow-sm hover:shadow text-white`}
                    >
                      {isSubmitted ? (
                        <div className="flex items-center justify-center">
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-1.5"></div>
                          <span>Processing...</span>
                        </div>
                      ) : (
                        'SUBMIT'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;