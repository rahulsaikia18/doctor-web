/**
 * Dynamically loads the Razorpay Checkout script.
 * Safe to call multiple times – won't insert duplicate <script> tags.
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    
    const existingScript = document.getElementById('razorpay-sdk');
    if (existingScript) {
      // Script is already added but Razorpay isn't available yet
      // Wait for it to load
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};
