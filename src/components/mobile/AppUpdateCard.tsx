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
    try {
      await downloadAndApplyOtaUpdate(status.manifest, { applyImmediately: true });
      toast.success("Update installed");
    } catch (err) {
      toast.error("Could not install update", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Smartphone className="h-4 w-4 text-primary" aria-hidden />
          App Updates &amp; Version
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5 sm:grid-cols-2">
          <div>
            <div className="text-xs text-muted-foreground">Installed App</div>
            <div className="mt-0.5 text-sm font-medium text-foreground">
              {installed
                ? installed.isNative
                  ? `Android v${installed.nativeVersion} (Build ${installed.nativeVersionCode})`
                  : "Web Client"
                : "Checking..."}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Active Bundle</div>
            <div className="mt-0.5 font-mono text-sm font-medium text-foreground">
              {installed ? `v${installed.bundleVersion}` : "—"}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 px-3.5 py-3">
          <div className="space-y-0.5">
            <Label htmlFor="auto-update-switch" className="text-sm font-medium text-foreground">
              Auto-update on launch
            </Label>
            <p className="text-xs text-muted-foreground">
              Silently download new app updates in the background when opened.
            </p>
          </div>
          <Switch
            id="auto-update-switch"
            checked={autoUpdate}
            onCheckedChange={(checked) => void handleToggleAutoUpdate(checked)}
          />
        </div>

        {status?.state === "up_to_date" && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            <span>You are running the latest version (v{status.manifest.bundleVersion}).</span>
          </div>
        )}

        {status?.state === "ota_available" && (
          <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-foreground">
                Update v{status.manifest.bundleVersion} available
              </div>
              {status.manifest.releaseNotes && (
                <p className="text-xs text-muted-foreground">{status.manifest.releaseNotes}</p>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              disabled={applying}
              onClick={() => void handleApplyOta()}
              className="shrink-0 rounded-xl font-semibold"
            >
              {applying ? (
                <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <RotateCcw className="mr-2 h-3.5 w-3.5" aria-hidden />
              )}
              {applying ? "Installing..." : "Install & Restart"}
            </Button>
          </div>
        )}

        {status?.state === "apk_available" && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-foreground">
                New Android APK v{status.manifest.nativeVersion} available
              </div>
              <p className="text-xs text-muted-foreground">
                {status.manifest.releaseNotes ??
                  "A native update is required. Download and install the latest APK."}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => openApkDownload(status.manifest.apkUrl)}
              className="shrink-0 rounded-xl font-semibold"
            >
              <Download className="mr-2 h-3.5 w-3.5" aria-hidden />
              Download APK
            </Button>
          </div>
        )}

        {status?.state === "error" && <p className="text-xs text-destructive">{status.message}</p>}

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={checking || applying}
            onClick={() => void handleCheckUpdates()}
            className="rounded-xl font-medium"
          >
            {checking ? (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <RefreshCw className="mr-2 h-3.5 w-3.5" aria-hidden />
            )}
            {checking ? "Checking..." : "Check for Updates"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
