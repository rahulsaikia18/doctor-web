import React, { useEffect } from "react";
import bookingApi from "../../services/bookingApi";
import { loadCashfreeScript } from "../../utils/cashfreeLoader";

function Payment({
  onBack,
  packageData,
  selectedMember,
  selectedAddress,
  selectedSlot,
  setBookingOrder,
  bookingOrder,
}) {
  // const handlePay = async () => {
  //   try {
  //     // Initiate booking if not already done
  //     let order = bookingOrder;
  //     if (!order) {
  //       const res = await bookingApi.initiateBooking({
  //         packageId: packageData._id,
  //         memberId: selectedMember._id,
  //         addressId: selectedAddress._id,
  //         slotDate: selectedSlot.date.toISOString().split("T")[0],
  //         slotTime: selectedSlot.time,
  //       });

  //       console.log("Initiate Booking Response:", res);

  //       if (res.data.success) {
  //         order = res.data.order;
  //         setBookingOrder(order);
  //       } else {
  //         alert("Failed to initiate booking");
  //         return;
  //       }
  //     }

  //     // Load Cashfree and launch checkout
  //     await loadCashfreeScript();
  //     const cashfree = new window.Cashfree({ mode: "sandbox" });
  //     // const cashfree = new window.Cashfree({ mode: 'production' }); // or 'sandbox'
  //     cashfree.checkout({
  //       paymentSessionId: order.paymentSessionId,
  //       redirectTarget: "_self", // or '_blank' to open in new tab
  //       onSuccess: (data) => {
  //         // Call backend to confirm booking
  //         bookingApi.confirmBooking({ orderId: order.orderId }).then(() => {
  //           window.location.href = "/booking-success";
  //         });
  //       },

  //       onFailure: (error) => {
  //         alert("Payment failed");
  //         console.error(error);
  //       },
  //     });
  //   } catch (error) {
  //     console.error(error);
  //     alert("Something went wrong");
  //   }
  // };
  const handlePay = async () => {
    try {
      // Initiate booking if not already done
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
          return;
        }
      }

      // Load Cashfree SDK
      await loadCashfreeScript();
      // TODO: For PRODUCTION, change mode: "sandbox" to mode: "production"
      const cashfree = new window.Cashfree({ mode: "sandbox" }); 

      // Build return URL – after payment, user comes back here
      const returnUrl = `${window.location.origin}/payment-success?order_id=${order.orderId}`;

      // Launch checkout
      cashfree.checkout({
        paymentSessionId: order.paymentSessionId,
        redirectTarget: "_self", // stay in same tab
        returnUrl: returnUrl, // Cashfree will redirect here after payment
        onFailure: (error) => {
          alert("Payment failed: " + (error.message || "Unknown error"));
          console.error(error);
        },
      });
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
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
        <div className="flex flex-col items-Centre justify-Centre">
          <button
            onClick={handlePay}
            className="w-full py-4 bg-green-600 text-white text-xl font-bold rounded-lg hover:bg-green-700"
          >
            Pay Now
          </button>
          <p className="text-sm text-gray-500 mt-4">
            You will be redirected to secure payment page.
          </p>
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
