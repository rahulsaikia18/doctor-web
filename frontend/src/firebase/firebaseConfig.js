import { initializeApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";

// Use environment variables for config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Global verifier instance
let recaptchaVerifier = null;

// Initialize reCAPTCHA
export const initializeRecaptcha = () => {
  try {
    // Clear existing if any
    if (recaptchaVerifier) {
      try {
        recaptchaVerifier.clear();
      } catch (e) {
        // Ignore clear errors
      }
    }

    // Make sure container exists
    let container = document.getElementById("recaptcha-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "recaptcha-container";
      container.style.display = "none";
      document.body.appendChild(container);
    }

    // Create new verifier with correct auth instance
    recaptchaVerifier = new RecaptchaVerifier(
      container,
      {
        size: "invisible",
        callback: (response) => {
          console.log("reCAPTCHA solved:", response);
        },
        "expired-callback": () => {
          console.log("reCAPTCHA expired");
          recaptchaVerifier = null;
        },
      },
      auth
    );

    return recaptchaVerifier;
  } catch (error) {
    console.error("Failed to initialize reCAPTCHA:", error);
    return null;
  }
};

// Reset reCAPTCHA
export const resetRecaptcha = () => {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch (e) {
      // Ignore errors
    }
    recaptchaVerifier = null;
  }
  
  // Remove container
  const container = document.getElementById("recaptcha-container");
  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
  }
};

export const sendOTP = async (phoneNumber) => {
  try {
    // Format phone number
    const formattedPhone = phoneNumber.startsWith("+")
      ? phoneNumber
      : `+91${phoneNumber}`;

    console.log("Sending OTP to:", formattedPhone);

    // Initialize reCAPTCHA
    const appVerifier = initializeRecaptcha();
    
    if (!appVerifier) {
      throw new Error("Failed to initialize reCAPTCHA");
    }

    // Render reCAPTCHA
    await appVerifier.render();
    
    // Wait a bit for reCAPTCHA to be ready
    await new Promise(resolve => setTimeout(resolve, 300));

    console.log("Calling signInWithPhoneNumber...");
    const confirmationResult = await signInWithPhoneNumber(
      auth,
      formattedPhone,
      appVerifier
    );

    console.log("OTP sent successfully");
    return { success: true, confirmationResult };
    
  } catch (error) {
    console.error("Send OTP Error:", error.code, error.message, error);
    
    // Clean up on error
    resetRecaptcha();
    
    let errorMessage = error.message;
    
    // Handle specific Firebase errors
    switch (error.code) {
      case 'auth/too-many-requests':
        errorMessage = 'Too many requests. Please try again in a few minutes.';
        break;
      case 'auth/invalid-phone-number':
        errorMessage = 'Invalid phone number format. Please enter a valid 10-digit number.';
        break;
      case 'auth/quota-exceeded':
        errorMessage = 'Daily SMS limit reached. Please try again tomorrow.';
        break;
      case 'auth/captcha-check-failed':
        errorMessage = 'Security check failed. Please refresh the page and try again.';
        break;
      case 'auth/network-request-failed':
        errorMessage = 'Network error. Please check your internet connection.';
        break;
      case 'auth/app-not-authorized':
        errorMessage = 'App not authorized. Please contact support.';
        break;
      case 'auth/app-verification':
        errorMessage = 'Security verification failed. Please try again.';
        break;
    }
    
    return { success: false, error: errorMessage, code: error.code };
  }
};

export const verifyOTP = async (confirmationResult, otp) => {
  try {
    console.log("Verifying OTP...");
    
    if (!confirmationResult || !otp) {
      throw new Error("Invalid verification data");
    }
    
    const result = await confirmationResult.confirm(otp);
    const idToken = await result.user.getIdToken();
    
    console.log("OTP verified successfully");
    
    // Clean up recaptcha after successful verification
    resetRecaptcha();
    
    return { 
      success: true, 
      idToken, 
      user: result.user,
      userData: {
        uid: result.user.uid,
        phoneNumber: result.user.phoneNumber,
        email: result.user.email,
        displayName: result.user.displayName
      }
    };
    
  } catch (error) {
    console.error("Verify OTP Error:", error.code, error.message);
    
    let errorMessage = error.message;
    
    switch (error.code) {
      case 'auth/invalid-verification-code':
        errorMessage = 'Invalid OTP. Please enter the correct 6-digit code.';
        break;
      case 'auth/code-expired':
        errorMessage = 'OTP has expired. Please request a new one.';
        break;
      case 'auth/credential-already-in-use':
        errorMessage = 'This OTP has already been used. Please request a new one.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'This account has been disabled. Please contact support.';
        break;
    }
    
    return { success: false, error: errorMessage, code: error.code };
  }
};