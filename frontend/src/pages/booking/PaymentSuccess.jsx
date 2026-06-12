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
      if (!orderId) {
        setStatus("error");
        return;
      }

      try {
        let response;
        if (orderId.startsWith("BOOK_")) {
          response = await bookingApi.confirmBooking({ orderId });
        } else {
          response = await api.post("/payment/verify-payment", { orderId });
        }

        console.log("Confirm Response:", response); // debug

        if (response.data.success) {
          setStatus("success");
          setTimeout(() => {
            navigate("/booking-success");
          }, 2000);
        } else {
          setStatus("error");
        }
      } catch (error) {
        console.error("Confirm booking error:", error);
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

  // Success state – will redirect automatically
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
