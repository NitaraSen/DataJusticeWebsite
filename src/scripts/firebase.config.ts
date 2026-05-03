import {
  initializeApp,
  getApps,
  getApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyBm_VRiy6eXGE_6C4mEAcqAkmAkCliMwnQ",
  authDomain: "data-justice-website.firebaseapp.com",
  projectId: "data-justice-website",
  storageBucket: "data-justice-website.firebasestorage.app",
  messagingSenderId: "125000286208",
  appId: "1:125000286208:web:e6c158e92e5290844658e5",
  measurementId: "G-QE88G0BQRP",
};

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (appInstance) return appInstance;
  appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return appInstance;
}

export function getDb(): Firestore {
  if (dbInstance) return dbInstance;
  dbInstance = getFirestore(getFirebaseApp());
  return dbInstance;
}
