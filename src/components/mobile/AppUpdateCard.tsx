import { useEffect, useState } from "react";
import { CheckCircle2, Download, Loader2, RefreshCw, RotateCcw, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  checkForAppUpdates,
  downloadAndApplyOtaUpdate,
  getAutoUpdateEnabled,
  getInstalledAppInfo,
  openApkDownload,
  setAutoUpdateEnabled,
  type InstalledAppInfo,
  type UpdateStatus,
} from "@/services/appUpdateService";

export function AppUpdateCard() {
  const [installed, setInstalled] = useState<InstalledAppInfo | null>(null);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [checking, setChecking] = useState(false);
  const [applying, setApplying] = useState(false);
  const [otaFailed, setOtaFailed] = useState(false);
  const [status, setStatus] = useState<UpdateStatus | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([getInstalledAppInfo(), getAutoUpdateEnabled()]).then(([info, enabled]) => {
      if (!active) return;
      setInstalled(info);
      setAutoUpdate(enabled);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleAutoUpdate = async (checked: boolean) => {
    setAutoUpdate(checked);
    await setAutoUpdateEnabled(checked);
    toast.success(checked ? "Auto-update on launch enabled" : "Auto-update on launch disabled");
  };

  const handleCheckUpdates = async () => {
    setChecking(true);
    setOtaFailed(false);
    const outcome = await checkForAppUpdates();
    setStatus(outcome);
    setChecking(false);

    if (outcome.state === "up_to_date") {
      toast.success("App is up to date");
    } else if (outcome.state === "ota_available") {
      toast.info(`Update v${outcome.manifest.bundleVersion} available`);
    } else if (outcome.state === "apk_available") {
      toast.info(`New Android APK v${outcome.manifest.nativeVersion} available`);
    } else {
      toast.error("Update check failed", { description: outcome.message });
    }
  };

  const handleApplyOta = async () => {
    if (status?.state !== "ota_available") return;
    setApplying(true);
    setOtaFailed(false);
    try {
      await downloadAndApplyOtaUpdate(status.manifest, { applyImmediately: true });
      toast.success("Update installed");
    } catch (err) {
      setOtaFailed(true);
      toast.error("Could not install update", {
        description: err instanceof Error ? err.message : "Tap Download APK to update directly.",
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Smartphone className="h-4 w-4 text-primary" aria-hidden />
            App Updates &amp; Version
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={checking || applying}
            onClick={() => void handleCheckUpdates()}
            className="h-8 rounded-lg px-2.5 text-xs font-medium"
          >
            {checking ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            )}
            {checking ? "Checking..." : "Check"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
            <div className="text-[11px] text-muted-foreground">Installed App</div>
            <div className="mt-0.5 truncate text-xs font-semibold text-foreground">
              {installed
                ? installed.isNative
                  ? `v${installed.nativeVersion} (Build ${installed.nativeVersionCode})`
                  : "Web Client"
                : "..."}
            </div>
          </div>
          <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
            <div className="text-[11px] text-muted-foreground">Active Bundle</div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-foreground">
              {installed ? `v${installed.bundleVersion}` : "—"}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2">
          <div className="min-w-0">
            <Label htmlFor="auto-update-switch" className="text-xs font-medium text-foreground">
              Auto-update on launch
            </Label>
            <p className="truncate text-[11px] text-muted-foreground">
              Download updates in background
            </p>
          </div>
          <Switch
            id="auto-update-switch"
            checked={autoUpdate}
            onCheckedChange={(checked) => void handleToggleAutoUpdate(checked)}
          />
        </div>

        {status?.state === "up_to_date" && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>Up to date (v{status.installed.bundleVersion}).</span>
          </div>
        )}

        {status?.state === "ota_available" && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-foreground">
                Update v{status.manifest.bundleVersion} available
              </div>
              {status.manifest.releaseNotes && (
                <p className="truncate text-[11px] text-muted-foreground">
                  {status.manifest.releaseNotes}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {otaFailed && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openApkDownload(status.manifest.apkUrl)}
                  className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                  APK
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                disabled={applying}
                onClick={() => void handleApplyOta()}
                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
              >
                {applying ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
                ) : (
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                )}
                {applying ? "Installing..." : "Install"}
              </Button>
            </div>
          </div>
        )}

        {status?.state === "apk_available" && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-foreground">
                APK v{status.manifest.nativeVersion} available
              </div>
              <p className="truncate text-[11px] text-muted-foreground">
                {status.manifest.releaseNotes ?? "Download latest APK."}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => openApkDownload(status.manifest.apkUrl)}
              className="h-8 shrink-0 rounded-lg px-2.5 text-xs font-semibold"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Download
            </Button>
          </div>
        )}

        {status?.state === "error" && (
          <p className="text-xs text-destructive">{status.message}</p>
        )}
      </CardContent>
    </Card>
  );
}
