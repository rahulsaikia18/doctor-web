import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, updateProfile, closeAuthModal } from '../redux/slices/authSlice';
import { sendOTP, verifyOTP } from '../firebase/firebaseConfig';
import toast from 'react-hot-toast';
import {
  PhoneIcon,
  LockClosedIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  UserIcon,
  EnvelopeIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';

const AuthModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthModalOpen, error, user } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [step, setStep] = useState(1); // 1: Phone/Details, 2: OTP, 3: Complete Profile (if needed)

  // Form states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  const [countdown, setCountdown] = useState(0);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const recaptchaContainerRef = useRef(null);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isAuthModalOpen) {
      setStep(1);
      setPhoneNumber('');
      setFullName('');
      setEmail('');
      setOtp('');
      setConfirmationResult(null);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSendOTP = async () => {
    if (phoneNumber.length !== 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }
    if (activeTab === 'register' && (!fullName.trim() || !email.trim())) {
      toast.error('Please fill in all details');
      return;
    }
    setSendingOTP(true);

    try {
      const result = await sendOTP(phoneNumber);

      if (result.success) {
        setConfirmationResult(result.confirmationResult);
        setStep(2);
        setCountdown(60);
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
        const result = await dispatch(login({
          idToken: verificationResult.idToken
        }));

        if (result.payload?.user) {
          const loggedInUser = result.payload.user;
          toast.success('Authentication successful!');

          if (activeTab === 'register') {
            // Update profile with details collected in step 1
            await dispatch(updateProfile({ fullName, email })).unwrap();
            dispatch(closeAuthModal());
            navigate(loggedInUser.role === 'admin' ? '/admin/dashboard' : '/dashboard');
          } else {
            // Login flow: check if missing details
            if (!loggedInUser.fullName || !loggedInUser.email) {
              setStep(3); // Switch to Complete Profile step
            } else {
              dispatch(closeAuthModal());
              navigate(loggedInUser.role === 'admin' ? '/admin/dashboard' : '/dashboard');
            }
          }
        } else if (result.error) {
          toast.error(result.error);
        }
      } else {
        toast.error(`OTP verification failed: ${verificationResult.error}`);
      }
    } catch (error) {
      toast.error('OTP verification failed. Please try again.');
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleCompleteProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast.error('Please fill in all details');
      return;
    }
    setUpdatingProfile(true);
    try {
      await dispatch(updateProfile({ fullName, email })).unwrap();
      toast.success('Profile completed successfully!');
      dispatch(closeAuthModal());
      navigate(user?.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (error) {
      toast.error('Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/\D/g, '');
    return cleaned.slice(0, 10);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
        onClick={() => dispatch(closeAuthModal())}
      ></div>

      {/* Modal Content - Glassmorphism */}
      <div className="relative w-full max-w-md bg-white/95 backdrop-blur-xl border border-white/60 rounded-3xl shadow-2xl p-6 sm:p-8 transform transition-all overflow-hidden my-auto">
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-blue-400 to-indigo-500"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-100/50 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none"></div>

        {/* Close Button */}
        <button 
          type="button"
          onClick={() => dispatch(closeAuthModal())}
          className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-800 bg-white/80 hover:bg-white rounded-full transition-colors z-[100] shadow-sm border border-gray-200 cursor-pointer"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6 relative z-10">
          <div className="mx-auto h-16 w-auto flex items-center justify-center mb-4">
            <img src={logo} alt="Dupleix Diagnostic Centre" className="h-full w-auto rounded-lg drop-shadow-sm" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Dupleix Diagnostics
          </h2>
          <p className="mt-1 text-sm text-gray-600 font-medium">
            {step === 3 ? "Complete Your Profile" : "Secure access to your reports"}
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 bg-red-50 border-l-4 border-red-500 rounded-lg p-3 text-sm text-red-700 relative z-10 shadow-sm">
            {error}
          </div>
        )}

        <div id="recaptcha-container" ref={recaptchaContainerRef} className="relative z-10"></div>

        {/* Steps Logic */}
        {step === 1 && (
          <div className="relative z-10 space-y-6">
            {/* Tabs */}
            <div className="flex p-1 bg-gray-100/80 backdrop-blur-md rounded-xl border border-gray-200/50">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'login' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                onClick={() => setActiveTab('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'register' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                onClick={() => setActiveTab('register')}
              >
                Create Account
              </button>
            </div>

            <div className="space-y-4">
              {activeTab === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10 block w-full px-4 py-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-gray-900 placeholder-gray-400 transition-all shadow-sm"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 block w-full px-4 py-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-gray-900 placeholder-gray-400 transition-all shadow-sm"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="absolute inset-y-0 left-10 pl-2 flex items-center pointer-events-none border-r border-gray-300 pr-2">
                    <span className="text-gray-500 text-sm font-semibold">+91</span>
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                    className="pl-24 block w-full px-4 py-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-gray-900 placeholder-gray-400 transition-all shadow-sm font-medium"
                    placeholder="9876543210"
                    maxLength={10}
                    disabled={sendingOTP}
                  />
                </div>
              </div>
            </div>

            <button
              id="send-otp-button"
              onClick={handleSendOTP}
              disabled={sendingOTP || phoneNumber.length !== 10}
              className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl  font-bold   bg-blue-600 text-white focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/30 group border border-white/20"
            >
              {sendingOTP ? 'Sending OTP...' : (
                <>
                  {activeTab === 'register' ? 'Create Account' : 'Send OTP'}
                  <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="relative z-10 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2 ml-1">
                <label className="block text-xs font-semibold text-gray-700">Enter OTP</label>
                {countdown > 0 ? (
                  <span className="text-xs text-gray-500 font-medium">Resend in <span className="font-bold">{countdown}s</span></span>
                ) : (
                  <button type="button" onClick={handleSendOTP} disabled={sendingOTP} className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center">
                    <ArrowPathIcon className="h-3.5 w-3.5 mr-1" /> Resend
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="pl-12 block w-full px-4 py-4 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 text-center text-2xl tracking-[0.5em] font-bold text-gray-900 transition-all shadow-sm"
                  placeholder="000000"
                  maxLength={6}
                  disabled={verifyingOTP}
                />
              </div>
              <p className="mt-3 text-center text-xs text-gray-500">
                OTP sent to <span className="font-bold text-gray-700">+91 {phoneNumber}</span>{' '}
                <button type="button" onClick={() => setStep(1)} className="text-blue-600 font-semibold hover:underline">Edit</button>
              </p>
            </div>

            <button
              type="submit"
              disabled={verifyingOTP || otp.length !== 6}
              className="w-full py-3.5 rounded-xl text-white font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-green-500/30 border border-white/20"
            >
              {verifyingOTP ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleCompleteProfile} className="relative z-10 space-y-5">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-2">
              <p className="text-sm text-blue-800 font-medium text-center">
                Almost there! Please provide your details to complete your profile.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-10 block w-full px-4 py-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 text-gray-900 shadow-sm"
                  placeholder="John Doe"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 block w-full px-4 py-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 text-gray-900 shadow-sm"
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={updatingProfile}
              className="w-full py-3.5 rounded-xl text-white font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/30 border border-white/20 mt-4"
            >
              {updatingProfile ? 'Saving...' : 'Complete Profile & Continue'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default AuthModal;
