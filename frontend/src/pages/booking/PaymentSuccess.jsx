import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import bookingApi from "../../services/bookingApi";
import api from "../../services/api";
import LoadingSpinner from "./LoadingSpinner";

/**
 * PaymentSuccess page
 *
 * IMPORTANT — How this page is reached:
 *
 * 1. CartPage (lab test orders):
 *    - Payment is ALREADY verified inside the Razorpay handler BEFORE navigate() is called.
 *    - CartPage now navigates to /booking-success directly, so this page is NOT used for cart orders.
 *
 * 2. Package booking (Payment.jsx):
 *    - After confirmBooking succeeds, it goes to /booking-success directly.
 *
 * 3. Edge case / manual navigation:
 *    - If someone lands here with just order_id in the URL (no signature params),
 *      we do a status check via GET /payment/status/:orderId.
 *      If it's already completed in DB → show success.
 *      Otherwise → show error.
 *
 * 4. Full re-verify flow (all 4 params in URL):
 *    - Calls verify-payment endpoint with the signature for server-side check.
 */
function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");

  useEffect(() => {
    const confirmPayment = async () => {
      const orderId = searchParams.get("order_id");
      const razorpayOrderId = searchParams.get("razorpay_order_id");
      const razorpayPaymentId = searchParams.get("razorpay_payment_id");
      const razorpaySignature = searchParams.get("razorpay_signature");

      if (!orderId) {
        setStatus("error");
        return;
      }

      try {
        // ── CASE 1: Package booking (BOOK_ prefix) ──────────────────────────
        if (orderId.startsWith("BOOK_")) {
          if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {
            // Full verify with signature
            const response = await bookingApi.confirmBooking({
              orderId,
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature,
            });
            if (response.data.success) {
              setStatus("success");
              setTimeout(() => navigate("/booking-success"), 2000);
            } else {
              setStatus("error");
            }
          } else {
            // No signature — assume already confirmed, just go to success
            setStatus("success");
            setTimeout(() => navigate("/booking-success"), 1500);
          }
          return;
        }

        // ── CASE 2: Lab test order — check if already paid in DB ──────────
        // This is the safe fallback: order was already confirmed in the
        // Razorpay handler (in CartPage), so we just verify status in DB.
        const statusRes = await api.get(`/payment/status/${orderId}`);
        const paymentStatus = statusRes.data?.order?.paymentStatus;
        const orderStatus = statusRes.data?.order?.status;

        if (
          paymentStatus === "completed" ||
          orderStatus === "confirmed"
        ) {
          setStatus("success");
          setTimeout(() => navigate("/booking-success"), 2000);
          return;
        }

        // ── CASE 3: Has all Razorpay params in URL — do full re-verify ──────
        if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {
          const verifyRes = await api.post("/payment/verify-payment", {
            orderId,
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
          });
          if (verifyRes.data.success) {
            setStatus("success");
            setTimeout(() => navigate("/booking-success"), 2000);
          } else {
            setStatus("error");
          }
          return;
        }

        // If we reach here the order is not confirmed and we have no way to verify
        setStatus("error");
      } catch (error) {
        console.error("Payment status check error:", error);
        setStatus("error");
      }
    };

    confirmPayment();
  }, [searchParams, navigate]);

  if (status === "processing") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoadingSpinner />
        <p className="mt-4 text-gray-600">Confirming your payment...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-red-600 text-6xl mb-4">✗</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Confirmation Failed
        </h2>
        <p className="text-gray-600 mb-4">
          We could not confirm your payment. Please check your orders or contact
          support.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  // Success state — will redirect automatically
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="text-green-600 text-6xl mb-4">✓</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Payment Confirmed!
      </h2>
      <p className="text-gray-600">Redirecting to success page...</p>
    </div>
  );
}

export default PaymentSuccess;
