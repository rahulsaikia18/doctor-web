// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCRwYkpsgZJ0cXVtWYFsSGTQVAheoPtDSM",
  authDomain: "doctor-5e100.firebaseapp.com",
  projectId: "doctor-5e100",
  storageBucket: "doctor-5e100.firebasestorage.app",
  messagingSenderId: "354506868171",
  appId: "1:354506868171:web:56802a71d550ea99c7e24e",
  measurementId: "G-XRT1SFBBHM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);