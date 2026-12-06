# AxisOS v2.3 Setup Guide

This repository contains **zero hardcoded API keys, Firebase project IDs, or personal credentials**. Anyone cloning this repository runs their own isolated, single-owner Windows installer (`.exe`) and standalone Android app (`.apk`) connected to their own Firebase project.

## 1. Create Your Firebase Project (Free Spark Tier)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication → Sign-in method → Google** (leave Email/Password and Anonymous disabled).
3. Under **Authentication → Settings → Authorized domains**, ensure `localhost` is listed and add `appassets.androidplatform.net` (used by the standalone Android APK).
4. Create a **Cloud Firestore** database in **Production mode**.

## 2. Configure Local Environment Files (Gitignored)
1. Copy `.env.example` to `.env.local` and `.firebaserc.example` to `.firebaserc`.
2. Fill in your `VITE_FIREBASE_*` keys, `VITE_OWNER_EMAIL`, and local `UE_ENGINE_DIR` / `UE_PROJECTS_ROOT` paths inside `.env.local`.
3. No Firebase Admin SDK private key is required.

## 3. Build Windows Installer & Standalone Android APK
```powershell
npm install
npm run typecheck
npm run test
npm run security:scan

# Windows interactive NSIS Setup Wizard -> dist-desktop\AxisOS-Setup-<version>.exe
npm run build:win

# Standalone offline-first Android APK -> android\app\build\outputs\apk\debug\app-debug.apk
npm run build:android
```

## 4. First Sign-In, Lock Firestore Rules & Local BYOK Gemini Key
1. Install and launch **AxisOS** on Windows, then click **Continue with Owner Google Account** (opens your default Chrome/Edge browser cleanly and returns to AxisOS).
2. Copy your verified Google **UID** from **Security & Devices**, paste it into `VITE_OWNER_UID` inside `.env.local`, and deploy single-owner Firestore rules:
   ```powershell
   npm run rules:deploy
   ```
3. Sign in on your Android phone, verify both devices under **Security & Devices**, and click **Lock Device Registry**.
4. *(Optional)* Paste your personal Gemini API key under **Security & Devices → Personal Gemini API Key** (stored locally on-device only, never committed to Git).
