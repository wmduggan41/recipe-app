// src/lib/firebase.ts
// Firebase is initialized lazily, in the browser only, so `next build` and
// server rendering never touch it (and never fail when the keys are missing).
import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { Auth, connectAuthEmulator, getAuth } from "firebase/auth";
import { connectDatabaseEmulator, Database, getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  // Optional: defaults to https://<projectId>-default-rtdb.firebaseio.com
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

/** True when running in the browser with Firebase keys configured. */
export const isFirebaseAvailable = (): boolean =>
  typeof window !== "undefined" && Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// For local testing only: `firebase emulators:start --only auth,database`
// and NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true in .env.local.
const useEmulators = process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === "true";
let authInstance: Auth | null = null;
let dbInstance: Database | null = null;

function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseAvailable()) return null;
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth | null {
  if (authInstance) return authInstance;
  const app = getFirebaseApp();
  if (!app) return null;
  authInstance = getAuth(app);
  if (useEmulators) connectAuthEmulator(authInstance, "http://127.0.0.1:9099", { disableWarnings: true });
  return authInstance;
}

export function getFirebaseDb(): Database | null {
  if (dbInstance) return dbInstance;
  const app = getFirebaseApp();
  if (!app) return null;
  dbInstance = getDatabase(app);
  if (useEmulators) connectDatabaseEmulator(dbInstance, "127.0.0.1", 9000);
  return dbInstance;
}
