// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB1zyg5Meud2TSLRIAd9CiK1BBIVHJdRHM",
  authDomain: "pagpex.firebaseapp.com",
  projectId: "pagpex",
  storageBucket: "pagpex.firebasestorage.app",
  messagingSenderId: "34382586404",
  appId: "1:34382586404:web:ac084931ba7603511deeb1",
  measurementId: "G-V3P9G6Q9LC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
