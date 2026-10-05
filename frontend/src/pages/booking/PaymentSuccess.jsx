import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import bookingApi from "../../services/bookingApi";
import api from "../../services/api";
import LoadingSpinner from "./LoadingSpinner";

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

        if (orderId.startsWith("BOOK_")) {
          if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {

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

            setStatus("success");
            setTimeout(() => navigate("/booking-success"), 1500);
          }
          return;
        }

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
