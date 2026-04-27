import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyAoCBJeCumxtGFi8W-A_nMGjKZG9pj0XXc",
    authDomain: "blogs-portfolio.firebaseapp.com",
    projectId: "blogs-portfolio",
    storageBucket: "blogs-portfolio.firebasestorage.app",
    messagingSenderId: "416793516792",
    appId: "1:416793516792:web:6f77727ae8c2764e00b90d",
    measurementId: "G-E6W3KD7035"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
