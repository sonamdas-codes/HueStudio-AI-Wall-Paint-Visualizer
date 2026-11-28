import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBwjmlLVn3q5agRyFO5yx-ntQrXyfHBfP4",
  authDomain: "huestudio-150d5.firebaseapp.com",
  projectId: "huestudio-150d5",
  storageBucket: "huestudio-150d5.firebasestorage.app",
  messagingSenderId: "599178994204",
  appId: "1:599178994204:web:c7d90fe91a640cf2ae75d9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();