import { initializeApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";

// 🔹 Firebase config (make sure env values are correct)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// 🔹 Init Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

/**
 * 🔥 IMPORTANT:
 * Create reCAPTCHA ONCE
 * Render it ONCE
 * Recreate it ONLY if it expires or errors
 */
const getRecaptchaVerifier = () => {
  if (!window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
      }
    );

    // 🔑 REQUIRED
    window.recaptchaVerifier.render();
  }

  return window.recaptchaVerifier;
};

// 📩 SEND OTP
export const sendOTP = async (phoneNumber) => {
  try {
    const formattedPhone =
      phoneNumber.startsWith("+") ? phoneNumber : `+91${phoneNumber}`;

    const appVerifier = getRecaptchaVerifier();

    const confirmationResult = await signInWithPhoneNumber(
      auth,
      formattedPhone,
      appVerifier
    );

    return {
      success: true,
      confirmationResult,
    };
  } catch (error) {
    console.error("Send OTP Error:", error);

    // 🔥 VERY IMPORTANT: reset broken verifier
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
      window.recaptchaVerifier = null;
    }

    return {
      success: false,
      error: error.message,
    };
  }
};

// ✅ VERIFY OTP
export const verifyOTP = async (confirmationResult, otp) => {
  try {
    const result = await confirmationResult.confirm(otp);
    const idToken = await result.user.getIdToken();

    return {
      success: true,
      user: result.user,
      idToken,
    };
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
