import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { sendOTP, verifyOTP } from '../firebase/firebaseConfig';
import toast from 'react-hot-toast';
import {
  PhoneIcon,
  LockClosedIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

const LoginForm = ({ onSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const recaptchaContainerRef = useRef(null);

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
    setSendingOTP(true);

    try {
      const result = await sendOTP(phoneNumber);

      if (result.success) {
        setConfirmationResult(result.confirmationResult);
        setShowOtp(true);
        setCountdown(60); // 60 seconds countdown
        toast.success('OTP sent successfully!');
      } else {
        toast.error(`Failed to send OTP: ${result.error}`);
      }
    } catch (error) {
      toast.error('Failed to send OTP. Please try again.');
      console.error('Error sending OTP:', error);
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
      return;
    }
    setVerifyingOTP(true);

    try {
      const verificationResult = await verifyOTP(confirmationResult, otp);

      if (verificationResult.success) {
        // Send the Firebase ID token to your backend
        const result = await dispatch(login({
          idToken: verificationResult.idToken
        }));

        if (result.payload?.user) {
          toast.success('Login successful!');
          if (onSuccess) {
             onSuccess(result.payload.user);
          }
        } else if (result.error) {
          toast.error(result.error);
        }
      } else {
        toast.error(`OTP verification failed: ${verificationResult.error}`);
      }
    } catch (error) {
      toast.error('OTP verification failed. Please try again.');
      console.error('Error verifying OTP:', error);
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) {
      toast.error(`Please wait ${countdown} seconds before resending OTP`);
      return;
    }

    setSendingOTP(true);

    try {
      const result = await sendOTP(phoneNumber);

      if (result.success) {
        setConfirmationResult(result.confirmationResult);
        setCountdown(60);
        toast.success('OTP resent successfully!');
      } else {
        toast.error(`Failed to resend OTP: ${result.error}`);
      }
    } catch (error) {
      toast.error('Failed to resend OTP. Please try again.');
      console.error('Error resending OTP:', error);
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
    const cleaned = value.replace(/\D/g, '');
    const limited = cleaned.slice(0, 10);
    return limited;
  };

  return (
    <div className="w-full space-y-6">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* reCAPTCHA Container (invisible) */}
      <div id="recaptcha-container" ref={recaptchaContainerRef}></div>

      {/* Phone Number Input */}
      {!showOtp ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <PhoneIcon className="h-5 w-5 text-gray-400" />
              </div>
              <div className="absolute inset-y-0 left-10 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 font-medium">+91</span>
              </div>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                onKeyPress={handleKeyPress}
                className="pl-20 appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition shadow-sm"
                placeholder="9876543210"
                disabled={sendingOTP}
                maxLength={10}
              />
            </div>
          </div>

          <button
            id="send-otp-button"
            type="button"
            onClick={handleSendOTP}
            disabled={sendingOTP || phoneNumber.length !== 10}
            className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md hover:shadow-lg"
          >
            {sendingOTP ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending OTP...
              </span>
            ) : (
              <span className="flex items-center">
                Send OTP
                <ArrowRightIcon className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </span>
            )}
          </button>
        </div>
      ) : (
        /* OTP Input Section */
        <form onSubmit={handleVerifyOTP} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                Enter OTP
              </label>
              {countdown > 0 ? (
                <span className="text-xs text-gray-500">
                  Resend in <span className="font-semibold text-blue-600">{countdown}s</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={sendingOTP}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center"
                >
                  <ArrowPathIcon className="h-3 w-3 mr-1" />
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
                className="pl-10 appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-xl tracking-widest font-bold shadow-sm"
                placeholder="000000"
                maxLength={6}
                disabled={verifyingOTP}
              />
            </div>
            <div className="mt-2 flex justify-between items-center text-xs">
              <span className="text-gray-500">
                Sent to: <span className="font-bold text-gray-700">+91 {phoneNumber}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowOtp(false);
                  setOtp('');
                  setConfirmationResult(null);
                }}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Change number
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={verifyingOTP || otp.length !== 6}
            className="w-full py-3 px-4 border border-transparent rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition font-bold shadow-md"
          >
            {verifyingOTP ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Verifying...
              </span>
            ) : (
              'Verify OTP'
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default LoginForm;
