import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

export interface FirebaseClientConfigStatus {
  isConfigured: boolean;
  missingKeys: string[];
}

const clientEnvMap = {
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function getFirebaseClientConfigStatus(): FirebaseClientConfigStatus {
  const missingKeys = Object.entries(clientEnvMap)
    .filter(([, value]) => !value || value.trim().length === 0)
    .map(([key]) => key);

  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedStorage: FirebaseStorage | null = null;

export function getFirebaseClient(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
  googleProvider: GoogleAuthProvider;
} | null {
  if (!getFirebaseClientConfigStatus().isConfigured) {
    return null;
  }

  if (!cachedApp) {
    cachedApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            apiKey: clientEnvMap.NEXT_PUBLIC_FIREBASE_API_KEY,
            authDomain: clientEnvMap.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: clientEnvMap.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            storageBucket: clientEnvMap.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: clientEnvMap.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
            appId: clientEnvMap.NEXT_PUBLIC_FIREBASE_APP_ID,
          });
  }

  if (!cachedAuth) cachedAuth = getAuth(cachedApp);
  if (!cachedDb) cachedDb = getFirestore(cachedApp);
  if (!cachedStorage) cachedStorage = getStorage(cachedApp);

  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  return {
    app: cachedApp,
    auth: cachedAuth,
    db: cachedDb,
    storage: cachedStorage,
    googleProvider,
  };
}
