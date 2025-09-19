// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "studio-5235984126-a0690",
  "appId": "1:1053918622256:web:c7e3e0f631ce4de2e533f5",
  "storageBucket": "studio-5235984126-a0690.firebasestorage.app",
  "apiKey": "AIzaSyCxXw-4-IycIRDJPjmasAY6oujQ0KwhGoQ",
  "authDomain": "studio-5235984126-a0690.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1053918622256"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
