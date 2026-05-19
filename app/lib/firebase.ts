import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD1021eGHlZyVjhRl-tUh-fpBi9N5YtsP0",
  authDomain: "saloon-d4b7f.firebaseapp.com",
  projectId: "saloon-d4b7f",
  storageBucket: "saloon-d4b7f.firebasestorage.app",
  messagingSenderId: "264780460017",
  appId: "1:264780460017:web:3cdaa445288d1602719e50",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);