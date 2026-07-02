import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Trash2, Plus, Minus, Tag, ChevronRight,
  Package, FlaskConical, Stethoscope, ArrowLeft, CheckCircle,
  Loader2, X, User, Phone, MapPin, Calendar, Clock, Home, Building2
} from 'lucide-react';
import { removeFromCart, updateQuantity, clearCart } from '../../redux/slices/cartSlice';
import Layout from '../../Layout/Layout';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';
import toast from 'react-hot-toast';
import { loadRazorpayScript } from '../../utils/razorpayLoader';
import { useEffect } from 'react';

const typeIcon = { test: FlaskConical, package: Package, doctor: Stethoscope };
const typeColor = {
  test: { grad: 'from-blue-500 to-cyan-500', badge: 'from-blue-500 to-cyan-500', light: 'bg-blue-50 text-blue-700' },
  package: { grad: 'from-purple-500 to-pink-500', badge: 'from-purple-500 to-pink-500', light: 'bg-purple-50 text-purple-700' },
  doctor: { grad: 'from-green-500 to-teal-500', badge: 'from-green-500 to-teal-500', light: 'bg-green-50 text-green-700' },
};

const STEPS = [
  { id: 1, label: 'Your Details', icon: User },
  { id: 2, label: 'Schedule', icon: Calendar },
  { id: 3, label: 'Confirm', icon: CheckCircle },
];

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total } = useSelector(s => s.cart);
  const { isAuthenticated, user } = useSelector(s => s.auth);

  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [step, setStep] = useState(1);
  const [checkoutForm, setCheckoutForm] = useState({
    name: user?.fullName || '', phone: user?.phoneNumber || '', address: '', date: '', timeSlot: 'morning', collectionType: 'home'
  });

  useEffect(() => {
    if (user) {
      setCheckoutForm(prev => ({
        ...prev,
        name: prev.name || user.fullName || '',
        phone: prev.phone || user.phoneNumber || ''
      }));
    }
  }, [user]);

  const discountAmt = coupon ? Math.round((total * coupon.discountPercentage) / 100) : 0;
  const finalTotal = Math.max(0, total - discountAmt);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponError(''); setCoupon(null);
    try {
      const res = await axios.post(`${AppUrl}/api/public/coupons/validate`, { code: couponCode, orderAmount: total });
      setCoupon(res.data.coupon);
      toast.success(res.data.message || 'Coupon applied!');
    } catch (e) {
      setCouponError(e?.response?.data?.message || 'Invalid coupon code');
    } finally { setCouponLoading(false); }
  };

  const removeCoupon = () => { setCoupon(null); setCouponCode(''); setCouponError(''); };

  const openCheckout = () => {
    if (!isAuthenticated) { toast.error('Please sign in to checkout'); return; }
    setStep(1); setShowCheckout(true);
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!checkoutForm.name.trim()) { toast.error('Please enter your name'); return; }
      if (!checkoutForm.phone.trim()) { toast.error('Please enter your phone number'); return; }
    }
    if (step === 2) {
      if (!checkoutForm.date) { toast.error('Please select a date'); return; }
      if (checkoutForm.collectionType === 'home' && !checkoutForm.address.trim()) {
        toast.error('Please enter your home address'); return;
      }
    }
    setStep(s => s + 1);
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const token = localStorage.getItem('token');
      const orderData = {
        items: items.map(i => ({
          itemType: i.type,
          itemId: i.id,
          name: i.name,
          price: Number(String(i.price || 0).replace(/[^0-9.-]+/g, '')) || 0,
          quantity: i.quantity
        })),
        totalAmount: total,
        discount: discountAmt,
        finalAmount: finalTotal,
        couponCode: coupon?.code,
        customerName: checkoutForm.name,
        customerPhone: checkoutForm.phone,
        address: { addressLine1: checkoutForm.address, phoneNumber: checkoutForm.phone },
        schedule: { date: checkoutForm.date, timeSlot: checkoutForm.timeSlot, type: checkoutForm.collectionType },
      };
      const res = await axios.post(`${AppUrl}/api/payment/create-order`, orderData, { headers: { Authorization: `Bearer ${token}` } });

      const order = res.data.order;
      const razorpayData = res.data.razorpayOrder;
      const razorpayError = res.data.razorpayError;

      if (razorpayError) {
        // Payment gateway failed — order is saved, but we couldn't create Razorpay order
        toast.error(`⚠️ Payment gateway error: ${razorpayError}`, { duration: 8000 });
        console.error('Razorpay error from backend:', razorpayError);
        return;
      }

      if (!razorpayData) {
        toast.error('Could not initiate payment. Please try again.');
        return;
      }

      // Load Razorpay SDK
      await loadRazorpayScript();

      if (!window.Razorpay) {
        toast.error('Razorpay SDK failed to load. Please check your internet connection.');
        return;
      }

      // Close modal before opening Razorpay popup
      setShowCheckout(false);

      // Open Razorpay checkout modal
      const options = {
        key: razorpayData.keyId,
        amount: razorpayData.amount,         // in paise
        currency: razorpayData.currency || 'INR',
        name: 'Dupleix Diagnostics',
        description: `Lab Test Booking (${items.length} item${items.length !== 1 ? 's' : ''})`,
        order_id: razorpayData.orderId,      // Razorpay order_XXXX id
        prefill: {
          name: checkoutForm.name,
          contact: checkoutForm.phone,
        },
        theme: { color: '#2563EB' },
        handler: async function (response) {
          // Payment successful — verify signature on backend
          try {
            await axios.post(
              `${AppUrl}/api/payment/verify-payment`,
              {
                orderId: order.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            // Payment verified & order confirmed in DB — go straight to success
            dispatch(clearCart());
            toast.success('🎉 Payment successful! Booking confirmed.');
            navigate('/booking-success');
          } catch (verifyErr) {
            console.error('Verification error:', verifyErr);
            toast.error('Payment was made but verification failed. Please contact support.');
          }
        },
        modal: {
          ondismiss: function () {
            setCheckoutLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        toast.error('Payment failed: ' + (response.error?.description || 'Unknown error'));
        setCheckoutLoading(false);
      });
      rzp.open();

    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      // Don't reset loading here — Razorpay modal handles it via ondismiss
      setCheckoutLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="w-36 h-36 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
              <ShoppingCart className="h-18 w-18 text-blue-400" style={{ width: 72, height: 72 }} />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Your cart is empty</h2>
            <p className="text-gray-500 mb-8 text-lg">Add tests, packages or consultations to get started.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => navigate('/tests')} className="px-6 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
                Browse Tests
              </button>
              <button onClick={() => navigate('/packages')} className="px-6 py-3.5 bg-white text-blue-600 border-2 border-blue-200 rounded-xl font-bold hover:bg-blue-50 transition-colors">
                View Packages
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/40 pt-6 pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 pt-4">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-4 group">
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back
            </button>
            <h1 className="text-3xl font-extrabold text-gray-900">Your Cart</h1>
            <p className="text-gray-500 mt-1">{items.length} item{items.length !== 1 ? 's' : ''} ready for booking</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map(item => {
                const Icon = typeIcon[item.type] || FlaskConical;
                const col = typeColor[item.type] || typeColor.test;
                return (
                  <div key={`${item.type}-${item.id}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex gap-4 hover:shadow-md transition-shadow">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                        onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <div className={`w-20 h-20 rounded-xl bg-gradient-to-br ${col.grad} flex items-center justify-center flex-shrink-0 ${item.image ? 'hidden' : 'flex'}`}>
                      <Icon className="h-9 w-9 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full mb-1.5 capitalize bg-gradient-to-r ${col.badge} text-white`}>
                            {item.type}
                          </span>
                          <h3 className="font-bold text-gray-900 line-clamp-1 text-base">{item.name}</h3>
                        </div>
                        <button
                          onClick={() => dispatch(removeFromCart({ id: item.id, type: item.type }))}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
                          <button
                            onClick={() => dispatch(updateQuantity({ id: item.id, type: item.type, quantity: item.quantity - 1 }))}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-gray-100"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-bold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => dispatch(updateQuantity({ id: item.id, type: item.type, quantity: item.quantity + 1 }))}
                            className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-blue-600 transition-colors border border-gray-100"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-xl font-extrabold text-blue-600">₹{((Number(String(item.price || 0).replace(/[^0-9.-]+/g, "")) || 0) * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button
                onClick={() => dispatch(clearCart())}
                className="text-sm text-red-500 hover:text-red-600 font-semibold flex items-center gap-1.5 px-4 py-2 hover:bg-red-50 rounded-xl transition-colors"
              >
                <Trash2 className="h-4 w-4" /> Clear Cart
              </button>
            </div>

            {/* Order Summary */}
            <div className="space-y-4">
              {/* Coupon */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-blue-600" /> Apply Coupon
                </h3>
                {coupon ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                    <div>
                      <p className="font-bold text-green-700">{coupon.code}</p>
                      <p className="text-xs text-green-600">{coupon.discountPercentage}% off applied 🎉</p>
                    </div>
                    <button onClick={removeCoupon} className="p-1 text-red-400 hover:text-red-600 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                      onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                      className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 font-medium"
                    />
                    <button
                      onClick={applyCoupon}
                      disabled={couponLoading}
                      className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center gap-1"
                    >
                      {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-red-500 text-xs mt-2 font-medium">{couponError}</p>}
              </div>

              {/* Price Summary */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span className="font-semibold">₹{total.toLocaleString('en-IN')}</span>
                  </div>
                  {coupon && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({coupon.discountPercentage}% off)</span>
                      <span className="font-bold">−₹{discountAmt.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Home Collection</span>
                    <span className="text-green-600 font-semibold">FREE</span>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex justify-between">
                    <span className="font-extrabold text-gray-900 text-lg">Total</span>
                    <span className="font-extrabold text-blue-600 text-xl">₹{finalTotal.toLocaleString('en-IN')}</span>
                  </div>
                  {coupon && (
                    <div className="bg-green-50 border border-green-100 rounded-xl py-2.5 text-center">
                      <p className="text-green-600 text-sm font-bold">🎉 You save ₹{discountAmt.toLocaleString('en-IN')}!</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={openCheckout}
                  className="w-full mt-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  Proceed to Checkout <ChevronRight className="h-5 w-5" />
                </button>
                <p className="text-center text-gray-400 text-xs mt-3">🔒 Secure &amp; Encrypted Checkout</p>
              </div>
            </div>
          </div>

          {/* ─── Why Choose Us ─── */}
          <div className="mt-10 mb-4 bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-8">
            <h2 className="text-center text-xl font-bold text-gray-800 mb-8">Why Choose Dupleix Diagnostic Centre?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {/* Card 1 */}
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" strokeLinecap="round" />
                    <path d="M11 8v3m0 0v3m0-3h3m-3 0H8" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-700 leading-snug">100% Honest Pricing</p>
              </div>
              {/* Card 2 */}
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9 22V12h6v10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-700 leading-snug">India's Widest Home Collection Network</p>
              </div>
              {/* Card 3 */}
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-700 leading-snug">100% Report Accuracy Guaranteed</p>
              </div>
              {/* Card 4 */}
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M17 20h5v-2a4 4 0 00-3-3.87" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9 20H4v-2a4 4 0 013-3.87" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="7" r="4" />
                    <path d="M15.73 13a4 4 0 010 7.15" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8.27 13a4 4 0 000 7.15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-700 leading-snug">1+ Lakh Patients Served with Family‑Like Care</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ─── Checkout Modal ─── */}
      {showCheckout && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && setShowCheckout(false)}
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-hidden flex flex-col">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-extrabold text-xl">Complete Booking</h2>
                <button onClick={() => setShowCheckout(false)} className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Step Indicators */}
              <div className="flex items-center justify-between">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const done = step > s.id;
                  const active = step === s.id;
                  return (
                    <React.Fragment key={s.id}>
                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${done ? 'bg-green-400 text-white' : active ? 'bg-white text-blue-600 shadow-lg' : 'bg-white/20 text-white/60'}`}>
                          {done ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                        </div>
                        <span className={`text-[10px] font-semibold ${active ? 'text-white' : 'text-white/60'}`}>{s.label}</span>
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-2 rounded ${step > s.id ? 'bg-green-400' : 'bg-white/20'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">

              {/* STEP 1: Your Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <User className="h-4 w-4 text-blue-500" /> Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="Patient name"
                      value={checkoutForm.name}
                      onChange={e => setCheckoutForm(p => ({ ...p, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <Phone className="h-4 w-4 text-blue-500" /> Phone Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={checkoutForm.phone}
                      onChange={e => setCheckoutForm(p => ({ ...p, phone: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 font-medium"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Schedule */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Collection Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'home', label: '🏠 Home Collection', desc: 'Free pickup at doorstep', icon: Home },
                        { value: 'lab', label: '🏥 Visit Lab', desc: 'Walk in to nearest center', icon: Building2 },
                      ].map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCheckoutForm(p => ({ ...p, collectionType: opt.value }))}
                          className={`py-3 px-4 rounded-xl font-semibold text-sm border-2 transition-all text-left ${checkoutForm.collectionType === opt.value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}
                        >
                          <p>{opt.label}</p>
                          <p className={`text-xs font-medium mt-0.5 ${checkoutForm.collectionType === opt.value ? 'text-blue-500' : 'text-gray-400'}`}>{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  {checkoutForm.collectionType === 'home' && (
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-blue-500" /> Home Address *
                      </label>
                      <textarea
                        placeholder="Full address with pincode"
                        value={checkoutForm.address}
                        onChange={e => setCheckoutForm(p => ({ ...p, address: e.target.value }))}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none font-medium"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-blue-500" /> Date *
                      </label>
                      <input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={checkoutForm.date}
                        onChange={e => setCheckoutForm(p => ({ ...p, date: e.target.value }))}
                        className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-blue-500" /> Time Slot *
                      </label>
                      <select
                        value={checkoutForm.timeSlot}
                        onChange={e => setCheckoutForm(p => ({ ...p, timeSlot: e.target.value }))}
                        className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-sm font-medium"
                      >
                        <option value="morning">Morning (6–10 AM)</option>
                        <option value="afternoon">Afternoon (10–2 PM)</option>
                        <option value="evening">Evening (2–6 PM)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Confirm */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-2.5">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-blue-600" /> Booking Summary
                    </h4>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-semibold text-gray-900">{checkoutForm.name}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Phone</span><span className="font-semibold text-gray-900">{checkoutForm.phone}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Collection</span><span className="font-semibold text-gray-900 capitalize">{checkoutForm.collectionType}</span></div>
                      {checkoutForm.address && <div className="flex justify-between gap-4"><span className="text-gray-500 flex-shrink-0">Address</span><span className="font-semibold text-gray-900 text-right">{checkoutForm.address}</span></div>}
                      <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="font-semibold text-gray-900">{checkoutForm.date}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Time</span><span className="font-semibold text-gray-900 capitalize">{checkoutForm.timeSlot}</span></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-gray-600 text-sm font-medium">Items ({items.length})</p>
                        {coupon && <p className="text-green-600 text-xs font-semibold">Coupon "{coupon.code}" applied</p>}
                      </div>
                      <div className="text-right">
                        {coupon && <p className="text-gray-400 line-through text-sm">₹{total.toLocaleString('en-IN')}</p>}
                        <p className="text-2xl font-extrabold text-blue-600">₹{finalTotal.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </div>
                   <p className="text-xs text-gray-400 text-center bg-gray-50 rounded-xl py-2.5 border border-gray-100">
                     🔒 Secure payment powered by Razorpay
                   </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex-shrink-0 px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              {step > 1 && (
                <button
                  onClick={() => setStep(s => s - 1)}
                  className="px-5 py-3 border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors"
                >
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  onClick={handleNextStep}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  Continue <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 disabled:opacity-60 flex items-center justify-center gap-2 hover:from-blue-700 hover:to-indigo-700 transition-all"
                >
                  {checkoutLoading
                    ? <><Loader2 className="h-5 w-5 animate-spin" /> Placing Order...</>
                    : <><CheckCircle className="h-5 w-5" /> Confirm Booking (₹{finalTotal.toLocaleString('en-IN')})</>
                  }
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
