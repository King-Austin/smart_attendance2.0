import { afterEach, describe, expect, it, vi } from "vitest";
import { checkForAppUpdates, compareSemver } from "./appUpdateService";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("compareSemver", () => {
  it("compares semantic versions accurately", () => {
    expect(compareSemver("2.0.6", "2.0.5")).toBe(1);
    expect(compareSemver("2.1.0", "2.0.9")).toBe(1);
    expect(compareSemver("v2.0.5", "2.0.5")).toBe(0);
    expect(compareSemver("2.0.4", "2.0.5")).toBe(-1);
  });
});

describe("checkForAppUpdates", () => {
  it("detects a newer OTA bundle when manifest bundleVersion is higher", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          bundleVersion: "2.0.6",
          bundleUrl: "https://example.test/bundle.zip",
          nativeVersion: "1.0",
          nativeVersionCode: 1,
          apkUrl: "https://example.test/smart-attendance.apk",
        }),
      }),
    );

    const outcome = await checkForAppUpdates();
    expect(outcome.state).toBe("ota_available");
  });

  it("reports up_to_date when manifest matches installed version", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          bundleVersion: "2.0.5",
          bundleUrl: "https://example.test/bundle.zip",
          nativeVersion: "1.0",
          nativeVersionCode: 1,
          apkUrl: "https://example.test/smart-attendance.apk",
        }),
      }),
    );

    const outcome = await checkForAppUpdates();
    expect(outcome.state).toBe("up_to_date");
  });

  it("returns error status cleanly when manifest cannot be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      }),
    );

    const outcome = await checkForAppUpdates();
    expect(outcome.state).toBe("error");
  });
});
