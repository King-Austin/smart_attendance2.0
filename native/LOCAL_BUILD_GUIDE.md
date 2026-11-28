# Local Android Builds Quick Reference

## Quick NPM Shortcuts (from `native/`)

### 1. Build Preview APK (Standalone Release)
```bash
npm run build:local:preview
```
* **Output Path:** `native/android/app/build/outputs/apk/release/app-release.apk`
* **Use case:** Send APK to test phones, verify standalone face detection & features without a dev server.

---

### 2. Build Development APK (Dev Client)
```bash
npm run build:local:dev
```
* **Output Path:** `native/android/app/build/outputs/apk/debug/app-debug.apk`
* **Use case:** Install on device and connect to Metro (`npm start`) for hot-reloading.

---

### 3. Open Output Folder in Windows Explorer
```powershell
explorer.exe native\android\app\build\outputs\apk\release
# or for debug:
explorer.exe native\android\app\build\outputs\apk\debug
```

