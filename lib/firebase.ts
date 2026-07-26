import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

// These values are safe to expose in client code; Firebase secures data with
// Firestore security rules, not by hiding the config. Env vars override the
// baked-in defaults so the same build works locally and on Vercel.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyBmWRlToY3nMpABHUgSzyVoP-hB-br1Xtc",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "memorylane-dc6dd.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "memorylane-dc6dd",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "memorylane-dc6dd.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "603633961061",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:603633961061:web:1a06fb7b0919c48da1de8c",
};

let firestore: Firestore | null = null;

export function getDb(): Firestore | null {
  if (firestore) return firestore;
  if (!firebaseConfig.projectId) return null;
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    firestore = getFirestore(app);
    return firestore;
  } catch {
    return null;
  }
}
