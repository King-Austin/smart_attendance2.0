import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { CapacitorUpdater } from "@capgo/capacitor-updater";
import { toast } from "sonner";
import { reportOperationalError } from "@/lib/operationalError";

export const APP_RELEASES_BASE_URL =
  "https://jtezcxkjjrrzqakrfukf.supabase.co/storage/v1/object/public/app-releases";

export const UPDATE_MANIFEST_URL = `${APP_RELEASES_BASE_URL}/version.json`;
export const DEFAULT_APK_URL = `${APP_RELEASES_BASE_URL}/smart-attendance.apk`;

const AUTO_UPDATE_PREF_KEY = "smart_attendance_auto_update_enabled";
const BUILTIN_BUNDLE_VERSION = "2.0.5";

export interface UpdateManifest {
  bundleVersion: string;
  bundleUrl: string;
  nativeVersion: string;
  nativeVersionCode: number;
  apkUrl: string;
  releaseNotes?: string;
  mandatory?: boolean;
  publishedAt?: string;
}

export interface InstalledAppInfo {
  isNative: boolean;
  nativeVersion: string;
  nativeVersionCode: number;
  bundleVersion: string;
}

export type UpdateStatus =
  | { state: "up_to_date"; installed: InstalledAppInfo; manifest: UpdateManifest }
  | { state: "ota_available"; installed: InstalledAppInfo; manifest: UpdateManifest }
  | { state: "apk_available"; installed: InstalledAppInfo; manifest: UpdateManifest }
  | { state: "error"; installed: InstalledAppInfo; message: string };

export function compareSemver(a: string, b: string): number {
  const pa = a
    .replace(/^v/i, "")
    .split(".")
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = b
    .replace(/^v/i, "")
    .split(".")
    .map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export async function getAutoUpdateEnabled(): Promise<boolean> {
  try {
    const { value } = await Preferences.get({ key: AUTO_UPDATE_PREF_KEY });
    if (value === "false") return false;
    if (value === "true") return true;
  } catch {
    // Fallback to localStorage on web
  }
  if (typeof window !== "undefined") {
    try {
      const local = localStorage.getItem(AUTO_UPDATE_PREF_KEY);
      if (local === "false") return false;
      if (local === "true") return true;
    } catch {
      // Ignore storage access errors
    }
  }
  return true;
}

export async function setAutoUpdateEnabled(enabled: boolean): Promise<void> {
  const serialized = enabled ? "true" : "false";
  try {
    await Preferences.set({ key: AUTO_UPDATE_PREF_KEY, value: serialized });
  } catch {
    // Ignore native storage errors
  }
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(AUTO_UPDATE_PREF_KEY, serialized);
    } catch {
      // Ignore storage access errors
    }
  }
}

export async function getInstalledAppInfo(): Promise<InstalledAppInfo> {
  const isNative = Capacitor.isNativePlatform();
  if (!isNative) {
    return {
      isNative: false,
      nativeVersion: BUILTIN_BUNDLE_VERSION,
      nativeVersionCode: 0,
      bundleVersion: BUILTIN_BUNDLE_VERSION,
    };
  }

  let nativeVersion = "1.0";
  let nativeVersionCode = 1;
  let bundleVersion = BUILTIN_BUNDLE_VERSION;

  try {
    const info = await App.getInfo();
    nativeVersion = info.version || nativeVersion;
    nativeVersionCode = Number.parseInt(info.build || "1", 10) || 1;
  } catch (err) {
    reportOperationalError("updater", "read native app info", err, { severity: "warning" });
  }

  try {
    const current = await CapacitorUpdater.current();
    const version = current?.bundle?.version;
    if (version && version !== "builtin") {
      bundleVersion = version;
    }
  } catch (err) {
    reportOperationalError("updater", "read current ota bundle", err, { severity: "warning" });
  }

  return {
    isNative: true,
    nativeVersion,
    nativeVersionCode,
    bundleVersion,
  };
}

export async function fetchUpdateManifest(): Promise<UpdateManifest> {
  const res = await fetch(`${UPDATE_MANIFEST_URL}?t=${Date.now()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Update manifest unavailable (HTTP ${res.status})`);
  }
  const data = (await res.json()) as Partial<UpdateManifest>;
  if (!data.bundleVersion || !data.bundleUrl) {
    throw new Error("Invalid update manifest received from release server.");
  }
  return {
    bundleVersion: data.bundleVersion,
    bundleUrl: data.bundleUrl,
    nativeVersion: data.nativeVersion ?? "1.0",
    nativeVersionCode: Number(data.nativeVersionCode ?? 1),
    apkUrl: data.apkUrl ?? DEFAULT_APK_URL,
    releaseNotes: data.releaseNotes,
    mandatory: Boolean(data.mandatory),
    publishedAt: data.publishedAt,
  };
}

export async function checkForAppUpdates(): Promise<UpdateStatus> {
  const installed = await getInstalledAppInfo();
  try {
    const manifest = await fetchUpdateManifest();

    if (installed.isNative && manifest.nativeVersionCode > installed.nativeVersionCode) {
      return { state: "apk_available", installed, manifest };
    }

    if (compareSemver(manifest.bundleVersion, installed.bundleVersion) > 0) {
      return { state: "ota_available", installed, manifest };
    }

    return { state: "up_to_date", installed, manifest };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not check for updates.";
    reportOperationalError("updater", "check for updates", err, { severity: "warning" });
    return { state: "error", installed, message };
  }
}

export async function downloadAndApplyOtaUpdate(
  manifest: UpdateManifest,
  options?: { applyImmediately?: boolean },
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const downloaded = await CapacitorUpdater.download({
    url: manifest.bundleUrl,
    version: manifest.bundleVersion,
  });
  await CapacitorUpdater.set(downloaded);
  if (options?.applyImmediately) {
    await CapacitorUpdater.reload();
  }
}

export function openApkDownload(apkUrl: string): void {
  if (typeof window === "undefined") return;
  window.open(apkUrl || DEFAULT_APK_URL, "_blank", "noopener,noreferrer");
}

export async function notifyAppReadyOnBoot(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapacitorUpdater.notifyAppReady();
  } catch (err) {
    reportOperationalError("updater", "notifyAppReady", err, { severity: "warning" });
  }
}

export async function runLaunchAutoUpdate(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const enabled = await getAutoUpdateEnabled();
  if (!enabled) return;

  const result = await checkForAppUpdates();
  if (result.state === "apk_available") {
    toast.info(`New Android APK v${result.manifest.nativeVersion} available`, {
      description: result.manifest.releaseNotes || "Tap Download to update the app.",
      action: {
        label: "Download",
        onClick: () => openApkDownload(result.manifest.apkUrl),
      },
      duration: 10_000,
    });
    return;
  }

  if (result.state === "ota_available") {
    try {
      await downloadAndApplyOtaUpdate(result.manifest, {
        applyImmediately: result.manifest.mandatory,
      });
      if (!result.manifest.mandatory) {
        toast.success(`App update v${result.manifest.bundleVersion} downloaded`, {
          description: "Restart now to apply, or it will apply on next launch.",
          action: {
            label: "Restart",
            onClick: () => {
              void CapacitorUpdater.reload();
            },
          },
          duration: 10_000,
        });
      }
    } catch (err) {
      reportOperationalError("updater", "background OTA download", err, { severity: "warning" });
    }
  }
}
