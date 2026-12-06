# AxisOS Setup Guide (Bring Your Own Firebase & API Keys)

This repository contains **zero hardcoded API keys, Firebase project IDs, or personal credentials**. Anyone cloning this repository runs their own isolated, single-owner instance with their own Firebase project and Gemini API key.

## 1. Create Your Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Authentication → Sign-in method → Google** (leave Email/Password and Anonymous disabled).
3. Create a **Cloud Firestore** database (Production mode).
4. Enable **Firebase Storage** (for UE 5.8 task verification screenshots).
5. Under **Project Settings → Your Apps → Web**, register a web app and copy the `NEXT_PUBLIC_FIREBASE_*` config values.
6. Under **Project Settings → Service Accounts**, click **Generate new private key** to obtain your `FIREBASE_ADMIN_*` credentials (never commit the JSON file).

## 2. Configure `.env.local`
1. Copy `.env.example` to `.env.local` and `.firebaserc.example` to `.firebaserc`.
2. Fill in your Firebase Client + Admin values, `OWNER_EMAIL`, `GEMINI_API_KEY`, and generate random hex secrets for `SESSION_COOKIE_SECRET` and `LOCAL_VERIFIER_SHARED_SECRET`:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. To get your exact `OWNER_UID`: sign in once (or look under **Firebase Console → Authentication → Users**) and copy your Google account UID into `OWNER_UID` in `.env.local`.

## 3. Render & Deploy Single-Owner Security Rules
```powershell
npm run rules:deploy
```
This renders `firestore.rules` and `storage.rules` locally (both gitignored) locked strictly to your `OWNER_UID`, then deploys them to your Firebase project.

## 4. Run AxisOS & Lock Your Trusted Devices
```powershell
npm install
npm run dev
```
1. Sign in with your Google account on your **Windows PC** and your **Mobile Phone** (open your deployed URL or LAN IP and install as a PWA).
2. Open **Security & Devices** and click **Lock Device Registry**. No third device can sign in afterward.

## 5. Run the Windows Local UE 5.8 Verifier (Outside-the-App Checks)
```powershell
powershell -ExecutionPolicy Bypass -File .\local-verifier\start-verifier.ps1
```
This starts the localhost-only bridge (`http://127.0.0.1:47891`) that verifies your installed Unreal Engine 5.8 version and inspects `.uproject`, `.uasset`, `.umap`, and packaged `.exe` builds inside `UE_PROJECTS_ROOT`.
