import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

export interface FirebaseClientConfigStatus {
  isConfigured: boolean;
  missingKeys: string[];
}

function getClientEnvMap() {
  return {
    VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export function getFirebaseClientConfigStatus(): FirebaseClientConfigStatus {
  const map = getClientEnvMap();
  const missingKeys = Object.entries(map)
    .filter(([, value]) => !value || String(value).trim().length === 0)
    .map(([key]) => key);

  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseClient(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
} | null {
  if (!getFirebaseClientConfigStatus().isConfigured) {
    return null;
  }

  const map = getClientEnvMap();

  if (!cachedApp) {
    cachedApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            apiKey: map.VITE_FIREBASE_API_KEY,
            authDomain: map.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: map.VITE_FIREBASE_PROJECT_ID,
            storageBucket: map.VITE_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: map.VITE_FIREBASE_MESSAGING_SENDER_ID,
            appId: map.VITE_FIREBASE_APP_ID,
          });
  }

  if (!cachedAuth) cachedAuth = getAuth(cachedApp);

  if (!cachedDb) {
    try {
      // Offline-first persistent local cache + multi-tab sync (ACCI OS dual-sync pattern)
      cachedDb = initializeFirestore(cachedApp, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      cachedDb = getFirestore(cachedApp);
    }
  }

  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  return {
    app: cachedApp,
    auth: cachedAuth,
    db: cachedDb,
    googleProvider,
  };
}
