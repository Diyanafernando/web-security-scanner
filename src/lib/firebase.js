// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyD6yNn5Nc3Dlhm_NOWA-WGMSMvoDLeIOe4',
  authDomain: 'web-security-scanner-4113b.firebaseapp.com',
  projectId: 'web-security-scanner-4113b',
  storageBucket: 'web-security-scanner-4113b.firebasestorage.app',
  messagingSenderId: '691543386269',
  appId: '1:691543386269:web:d9fde7a0da308ebf658c74',
  measurementId: 'G-82PN9EFGN7',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);
const storage = getStorage(app);
// Initialize the cliean SDK
const functions = getFunctions(app);
export default app;
export { auth, db, functions, storage };
