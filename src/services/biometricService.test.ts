import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeImageLighting, mapBiometricResponseError } from "./biometricService";

function makeFrame(
  width: number,
  height: number,
  pixelFn: (x: number, y: number) => [number, number, number],
): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height, colorSpace: "srgb" } as ImageData;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("biometric response error mapping", () => {
  it("maps validation face conditions without exposing provider details", () => {
    expect(mapBiometricResponseError(422, "No face found in supplied image")).toMatchObject({
      ok: false,
      code: "no_face",
    });
    expect(mapBiometricResponseError(422, "Multiple faces found")).toMatchObject({
      ok: false,
      code: "multiple_faces",
    });
    const generic = mapBiometricResponseError(422, "internal validation rule 91 failed");
    expect(generic).toMatchObject({ ok: false, code: "validation_error" });
    if (!generic.ok) expect(generic.message).not.toContain("rule 91");
  });

  it("maps server failures to the retryable service message", () => {
    const result = mapBiometricResponseError(503, "upstream traceback");
    expect(result).toMatchObject({ ok: false, code: "server_error" });
    if (!result.ok) {
      expect(result.message).toContain("Nothing was enrolled or recorded");
      expect(result.message).not.toContain("traceback");
    }
  });

  it("aborts InsightFace requests after fifteen seconds", async () => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_BIOMETRIC_API_URL", "https://biometric.test");
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("aborted", "AbortError"));
          });
        });
      }),
    );
    vi.resetModules();
    const { biometricService } = await import("./biometricService");
    const request = biometricService.enroll("encoded-image");
    await vi.advanceTimersByTimeAsync(15_000);
    await expect(request).resolves.toMatchObject({ ok: false, code: "request_timeout" });
  });
});

describe("analyzeImageLighting", () => {
  it("accepts artificially lit center face even when indoor background is dark", () => {
    const frame = makeFrame(40, 40, (x, y) => {
      const inCenter = x >= 10 && x < 30 && y >= 6 && y < 34;
      return inCenter ? [80, 62, 50] : [12, 12, 14];
    });
    expect(analyzeImageLighting(frame).status).toBe("good");
  });

  it("rejects pitch-dark frames", () => {
    const frame = makeFrame(40, 40, () => [12, 12, 12]);
    expect(analyzeImageLighting(frame).status).toBe("too_dark");
  });

  it("rejects overexposed glare frames", () => {
    const frame = makeFrame(40, 40, () => [250, 250, 250]);
    expect(analyzeImageLighting(frame).status).toBe("too_bright");
  });
});
