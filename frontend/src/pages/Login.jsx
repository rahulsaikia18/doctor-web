import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { sendOTP, verifyOTP, resetRecaptcha } from '../firebase/firebaseConfig';
import toast from 'react-hot-toast';
import { 
  PhoneIcon, 
  LockClosedIcon, 
  ArrowRightIcon,
  ArrowPathIcon ,
  ShieldCheckIcon 
} from '@heroicons/react/24/outline';

const Login = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  
  const recaptchaContainerRef = useRef(null);

  // Initialize on first load
  useEffect(() => {
    if (isFirstLoad) {
      // Ensure recaptcha container exists
      if (!document.getElementById("recaptcha-container")) {
        const container = document.createElement("div");
        container.id = "recaptcha-container";
        container.style.display = "none";
        document.body.appendChild(container);
      }
      setIsFirstLoad(false);
    }
    
    return () => {
      // Cleanup on unmount
      resetRecaptcha();
    };
  }, [isFirstLoad]);

  // Countdown timer
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOTP = async () => {
    if (phoneNumber.length !== 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }

    if (sendingOTP) return;
    
    setSendingOTP(true);
    
    try {
      // Clear any previous state
      resetRecaptcha();
      
      const result = await sendOTP(phoneNumber);
      
      if (result.success) {
        setConfirmationResult(result.confirmationResult);
        setShowOtp(true);
        setCountdown(60);
        setOtp(''); // Clear any previous OTP
        
        toast.success('OTP sent successfully! Please check your messages.');
        
        // Auto-focus OTP input
        setTimeout(() => {
          document.getElementById('otp')?.focus();
        }, 100);
        
      } else {
        toast.error(result.error || 'Failed to send OTP');
        
        // Set longer cooldown for specific errors
        if (result.code === 'auth/too-many-requests' || 
            result.code === 'auth/quota-exceeded') {
          setCountdown(120); // 2 minutes for rate limits
        }
      }
    } catch (error) {
      console.error('Unexpected error in handleSendOTP:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setSendingOTP(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    if (!confirmationResult) {
      toast.error('OTP session expired. Please request a new OTP.');
      setShowOtp(false);
      return;
    }

    setVerifyingOTP(true);
    
    try {
      const verificationResult = await verifyOTP(confirmationResult, otp);
      
      if (verificationResult.success) {
        // Send the Firebase ID token to your backend
        const result = await dispatch(login({ 
          idToken: verificationResult.idToken,
          phoneNumber: verificationResult.userData?.phoneNumber || `+91${phoneNumber}`
        }));
        
        if (result.payload?.user?.role === 'admin') {
          toast.success('Login successful!');
          navigate('/admin/dashboard');
        } else if (result.payload?.user) {
          toast.error('Access denied. Admin privileges required.');
          // Clear any stored tokens
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        } else if (result.error) {
          toast.error(result.error);
        }
      } else {
        toast.error(verificationResult.error || 'OTP verification failed');
        
        // Clear OTP on verification failure
        setOtp('');
        document.getElementById('otp')?.focus();
      }
    } catch (error) {
      console.error('Unexpected error in handleVerifyOTP:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) {
      toast.error(`Please wait ${countdown} seconds before resending OTP`);
      return;
    }
    
    if (sendingOTP) return;
    
    setSendingOTP(true);
    
    try {
      // Reset recaptcha before resending
      resetRecaptcha();
      
      const result = await sendOTP(phoneNumber);
      
      if (result.success) {
        setConfirmationResult(result.confirmationResult);
        setCountdown(60);
        setOtp(''); // Clear previous OTP
        toast.success('OTP resent successfully!');
        
        // Auto-focus OTP input
        setTimeout(() => {
          document.getElementById('otp')?.focus();
        }, 100);
      } else {
        toast.error(result.error || 'Failed to resend OTP');
        
        // Set longer cooldown for specific errors
        if (result.code === 'auth/too-many-requests' || 
            result.code === 'auth/quota-exceeded') {
          setCountdown(120);
        }
      }
    } catch (error) {
      console.error('Unexpected error in handleResendOTP:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setSendingOTP(false);
    }
  };

  const handleKeyPress = (e) => {
    // Only allow numbers
    if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  };

  const formatPhoneNumber = (value) => {
    // Remove all non-digits
    const cleaned = value.replace(/\D/g, '');
    // Limit to 10 digits
    return cleaned.slice(0, 10);
  };

  const handleBack = () => {
    setShowOtp(false);
    setOtp('');
    setConfirmationResult(null);
    resetRecaptcha();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md w-full space-y-8 p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl">
        {/* Logo and Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <ShieldCheckIcon className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
            Medical Admin Portal
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Secure access to the administration dashboard
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Hidden reCAPTCHA container */}
        <div id="recaptcha-container" style={{ display: 'none' }}></div>

        {/* Phone Number Input */}
        {!showOtp ? (
          <div className="space-y-6">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                </div>
                <div className="absolute inset-y-0 left-10 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500">+91</span>
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                  onKeyPress={handleKeyPress}
                  className="pl-24 appearance-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition duration-150 ease-in-out"
                  placeholder="9876543210"
                  disabled={sendingOTP}
                  maxLength={10}
                  autoComplete="tel"
                />
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Enter your 10-digit mobile number to receive OTP
              </p>
            </div>

            <button
              type="button"
              onClick={handleSendOTP}
              disabled={sendingOTP || phoneNumber.length !== 10}
              className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ease-in-out shadow-md"
            >
              {sendingOTP ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending OTP...
                </>
              ) : (
                <>
                  Send OTP
                  <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-150" />
                </>
              )}
            </button>
          </div>
        ) : (
          /* OTP Input Section */
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Enter OTP
                </label>
                {countdown > 0 ? (
                  <span className="text-sm text-gray-500">
                    Resend in <span className="font-semibold">{countdown}s</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={sendingOTP}
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center"
                  >
                    <ArrowPathIcon className="h-4 w-4 mr-1" />
                    Resend OTP
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onKeyPress={handleKeyPress}
                  className="pl-10 appearance-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-xl tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                  disabled={verifyingOTP}
                  autoComplete="one-time-code"
                  autoFocus
                />
              </div>
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  OTP sent to: <span className="font-semibold">+91 {phoneNumber}</span>
                </span>
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  Change number
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={handleBack}
                disabled={verifyingOTP}
                className="py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 transition duration-150 ease-in-out"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={verifyingOTP || otp.length !== 6}
                className="py-3 px-4 border border-transparent rounded-lg text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ease-in-out shadow-md"
              >
                {verifyingOTP ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </div>

            {/* Security Note */}
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex">
                <ShieldCheckIcon className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800 dark:text-green-300">
                    Secure Authentication
                  </h3>
                  <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                    Your OTP is valid for 10 minutes. Never share your OTP with anyone.
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Footer */}
        <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} Medical Admin. All rights reserved.
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              v1.0.0 • Secure OTP Authentication
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;