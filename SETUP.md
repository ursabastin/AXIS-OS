# AxisOS v1.1 Setup Guide (Pure Vite Offline-First Standalone Architecture)

This repository contains **zero hardcoded API keys, Firebase project IDs, or personal credentials**. Anyone cloning this repository runs their own isolated, single-owner Windows `.exe` and Android `.apk` with their own Firebase project and Gemini API key.

## 1. Create Your Firebase Project (Free Spark Tier)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Authentication → Sign-in method → Google** (leave Email/Password and Anonymous disabled).
3. Under **Authentication → Settings → Authorized domains**, ensure `localhost` is present and add `appassets.androidplatform.net` (for the standalone Android `.apk`).
4. Create a **Cloud Firestore** database (Production mode).

## 2. Configure `.env.local` (Gitignored)
1. Copy `.env.example` to `.env.local` and `.firebaserc.example` to `.firebaserc`.
2. Fill in your `VITE_FIREBASE_*` keys and `VITE_OWNER_EMAIL`.
3. No Firebase Admin private key is required.

## 3. Build Windows `.exe` & Standalone Android `.apk`
```powershell
npm install
npm run build:win       # Produces dist-desktop\win-unpacked\AxisOS.exe
npm run build:android   # Produces android\app\build\outputs\apk\debug\app-debug.apk
```

## 4. First Sign-In, Lock Firestore Rules & Add Local Gemini Key
1. Launch `AxisOS.exe` and click **Continue with Owner Google Account** (opens your real Chrome/Edge browser cleanly, then returns you to AxisOS).
2. Copy your Google **UID** from **Security & Devices** (or the first-run Firestore notice), paste it into `VITE_OWNER_UID` in `.env.local`, and deploy your single-owner Firestore rules:
   ```powershell
   npm run rules:deploy
   ```
3. Enroll your Windows PC and Android phone, then click **Lock Device Registry** in **Security & Devices**.
4. Paste your personal Gemini API key under **Security & Devices → Personal Gemini API Key** (stored locally on-device only, never synced to GitHub).
