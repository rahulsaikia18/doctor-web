// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDq-PQLmag_E5JZGW5DrZdlwWPMm9cLTNA",
  authDomain: "dupleixdiagnostics-3f601.firebaseapp.com",
  projectId: "dupleixdiagnostics-3f601",
  storageBucket: "dupleixdiagnostics-3f601.firebasestorage.app",
  messagingSenderId: "43543033593",
  appId: "1:43543033593:web:bacaba263f0f561e24d428",
  measurementId: "G-QBHRGN079Z"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);