
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDq-PQLmag_E5JZGW5DrZdlwWPMm9cLTNA",
  authDomain: "dupleixdiagnostics-3f601.firebaseapp.com",
  projectId: "dupleixdiagnostics-3f601",
  storageBucket: "dupleixdiagnostics-3f601.firebasestorage.app",
  messagingSenderId: "43543033593",
  appId: "1:43543033593:web:bacaba263f0f561e24d428",
  measurementId: "G-QBHRGN079Z"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);