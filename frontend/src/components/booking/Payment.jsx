import React, { useState } from "react";
import bookingApi from "../../services/bookingApi";
import { loadRazorpayScript } from "../../utils/razorpayLoader";

function Payment({
  onBack,
  packageData,
  selectedMember,
  selectedAddress,
  selectedSlot,
  setBookingOrder,
  bookingOrder,
}) {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    try {
      setLoading(true);

      // Step 1 – Initiate booking and get Razorpay order details
      let order = bookingOrder;
      if (!order) {
        const res = await bookingApi.initiateBooking({
          packageId: packageData._id,
          memberId: selectedMember._id,
          addressId: selectedAddress._id,
          slotDate: selectedSlot.date.toISOString().split("T")[0],
          slotTime: selectedSlot.time,
        });

        if (res.data.success) {
          order = res.data.order;
          setBookingOrder(order);
        } else {
          alert("Failed to initiate booking");
          setLoading(false);
          return;
        }
      }

      // Step 2 – Load Razorpay SDK
      const isLoaded = await loadRazorpayScript();

      if (!isLoaded || !window.Razorpay) {
        alert("Razorpay SDK failed to load. Please check your internet connection or disable adblockers.");
        setLoading(false);
        return;
      }

      // Step 3 – Open Razorpay checkout modal
      const options = {
        key: order.keyId,                   // Razorpay Key ID from backend
        amount: order.amount,               // in paise (backend already sends paise)
        currency: order.currency || "INR",
        name: "Dupleix Diagnostics",
        description: `Booking: ${packageData.name}`,
        order_id: order.razorpayOrderId,    // rzp order_XXXX id
        prefill: order.prefill || {
          name: selectedMember.fullName,
          email: "",
          contact: selectedMember.mobileNumber || "",
        },
        theme: { color: "#2563EB" },
        handler: async function (response) {
          // Step 4 – Payment successful; confirm booking on backend
          try {
            const confirmRes = await bookingApi.confirmBooking({
              orderId: order.orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (confirmRes.data.success) {
              window.location.href = "/booking-success";
            } else {
              alert("Payment confirmed but booking update failed. Please contact support.");
            }
          } catch (err) {
            console.error("Booking confirm error:", err);
            alert("Payment was successful but we could not update your booking. Please contact support.");
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);
        alert("Payment failed: " + (response.error?.description || "Unknown error"));
        setLoading(false);
      });
      rzp.open();
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Payment</h2>
      <div className="grid md:grid-cols-2 gap-8">
        {/* Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-4">Booking Summary</h3>
          <div className="space-y-2">
            <p>
              <span className="font-medium">Package:</span> {packageData.name}
            </p>
            <p>
              <span className="font-medium">Member:</span>{" "}
              {selectedMember.fullName} ({selectedMember.relation})
            </p>
            <p>
              <span className="font-medium">Address:</span>{" "}
              {selectedAddress.addressLine1}, {selectedAddress.city}
            </p>
            <p>
              <span className="font-medium">Slot:</span>{" "}
              {selectedSlot.date.toDateString()} at {selectedSlot.time}
            </p>
            <p className="text-xl font-bold mt-4">
              Total: ₹{packageData.discountedPrice || packageData.price}
            </p>
          </div>
        </div>

        {/* Payment button */}
        <div className="flex flex-col items-center justify-center">
          <button
            onClick={handlePay}
            disabled={loading}
            className="w-full py-4 bg-blue-600 text-white text-xl font-bold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {loading ? "Please wait..." : "Pay Now with Razorpay"}
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Secure payment powered by Razorpay.
          </p>
          <img
            src="https://razorpay.com/assets/razorpay-glyph.svg"
            alt="Razorpay"
            className="h-6 mt-2 opacity-70"
          />
        </div>
      </div>
      <div className="mt-6">
        <button onClick={onBack} className="px-6 py-2 border rounded-lg">
          Back
        </button>
      </div>
    </div>
  );
}

export default Payment;
