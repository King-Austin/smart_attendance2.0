import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.smartattendance.app",
  appName: "Smart Attendance",
  webDir: "dist/client",
  server: {
    androidScheme: "https",
    url: "https://smart-attendance-unizik.vercel.app",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: "#0f172a",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0f172a",
      overlaysWebView: false,
    },
    Geolocation: {},
    Camera: {},
    App: {
      // Allow callbacks to be registered for app URL open / back button events.
    },
    CapacitorUpdater: {
      // Self-hosted OTA updates via Supabase Storage (app-releases bucket).
      autoUpdate: false,
    },
  },
};

export default config;
