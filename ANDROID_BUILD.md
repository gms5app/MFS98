# MFS98 — Android APK & AAB Build Guide

This repository contains a complete **Capacitor 7 + Android Studio** project for **MFS98** (`com.gms5app.mfs98`), preserving the entire React/Vite/Firebase web application.

## Project Configuration
- **App Name:** MFS98
- **Package ID:** `com.gms5app.mfs98`
- **Minimum Android Version:** Android 8.0 (API 26)
- **Target / Compile SDK:** Android 15 (API 35)
- **Permissions:** Internet, Network State, Microphone (for Gemini Live Translate)
- **Native Integrations:** Hardware Back Button, Emerald Status Bar sync, Splash Screen, Network Status monitoring
- **Launcher Icons & Splash Screens:** Generated from the MFS98 emblem across `mdpi` through `xxxhdpi` (including safe-zone adaptive foreground on `#011A9C`)

## 1. Automated APK & AAB Build via GitHub Actions
Push this repository to GitHub on `main` or `master` (or trigger manually from **Actions → Build MFS98 Android APK & AAB → Run workflow**).

GitHub Actions automatically builds and uploads three downloadable artifacts:
1. **`MFS98-app-debug-apk`** (`MFS98-app-debug.apk`) — ready to install directly on Android devices for testing.
2. **`MFS98-app-release-apk`** (`MFS98-app-release.apk` or unsigned if no keystore secrets are configured).
3. **`MFS98-app-release-aab`** (`MFS98-app-release.aab`) — Google Play Store App Bundle.

### Optional: Signing Release APK & AAB in GitHub Actions
To produce a **signed** release APK and Play Store AAB, generate a keystore locally:
```bash
keytool -genkey -v -keystore mfs98-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias mfs98
base64 -w 0 mfs98-release.jks
```
Then add these four secrets under **GitHub Repo → Settings → Secrets and variables → Actions**:
- `MFS98_KEYSTORE_BASE64` — base64 string of `mfs98-release.jks`
- `MFS98_KEYSTORE_PASSWORD` — keystore password
- `MFS98_KEY_ALIAS` — key alias (e.g. `mfs98`)
- `MFS98_KEY_PASSWORD` — key password

*(Never commit `.jks` files or passwords into Git.)*

## 2. Build Locally in Android Studio
1. Install Node.js 22+, Java 21, and Android Studio.
2. Run:
   ```bash
   npm install
   npm run cap:sync
   npm run cap:open
   ```
3. In Android Studio, select **Build → Build Bundle(s) / APK(s) → Build APK(s)** (or **Generate Signed Bundle / APK** for Play Store).

## 3. Install `MFS98-app-debug.apk` on Your Android Phone
1. Download the `MFS98-app-debug-apk` artifact from GitHub Actions and unzip it.
2. Transfer `MFS98-app-debug.apk` to your Android phone.
3. Tap the file → if prompted, allow **Install unknown apps** for your file manager/browser → tap **Install**.

## Note on Backend AI Routes
Firebase Authentication and Firestore connect directly from the Android app. Server-side Gemini AI Studio features (`/api/gemini/*` and `/live-translate`) require a reachable HTTPS backend URL (`APP_URL`). Also add your Android signing SHA-1/SHA-256 fingerprints in Firebase Console if using native Google Sign-In enhancements.
