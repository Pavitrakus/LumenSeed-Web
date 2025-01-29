// Firebase configuration and initialization
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
    apiKey: "AIzaSyD3Mt-RRvk-K4Ig4MS9G3CBZqvzoiP5OMI",
    authDomain: "lumenseedai.firebaseapp.com",
    projectId: "lumenseedai",
    storageBucket: "lumenseedai.firebasestorage.app",
    messagingSenderId: "1034684350366",
    appId: "1:1034684350366:web:e126c8eda68fbdca3c208f",
    measurementId: "G-BYWSQ2B7LJ"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Analytics (only in browser)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
// updated render
// updated function
// updated validator
// updated listener
// updated emitter
// updated schema
// updated middleware
// updated formatter
// updated function
// updated model
// updated builder
// updated view
