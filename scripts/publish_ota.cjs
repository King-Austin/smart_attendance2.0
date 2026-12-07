const { execSync } = require("child_process");
const fs = require("fs");
const https = require("https");
const path = require("path");

const SUPABASE_HOST = "jtezcxkjjrrzqakrfukf.supabase.co";
const BUCKET = "app-releases";

function loadServiceKey() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return process.env.SUPABASE_SERVICE_ROLE_KEY.trim();
  }
  try {
    const envContent = fs.readFileSync(path.resolve(__dirname, "../.env"), "utf8");
    for (const line of envContent.split(/\r?\n/)) {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match && match[1].trim() === "SUPABASE_SERVICE_ROLE_KEY") {
        return match[2].trim();
      }
    }
  } catch (err) {
    console.error("Error loading .env file:", err.message);
  }
  return "";
}

function uploadObject(objectName, buffer, contentType, serviceKey) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: SUPABASE_HOST,
        path: `/storage/v1/object/${BUCKET}/${objectName}`,
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": contentType,
          "cache-control": "0",
          "x-upsert": "true",
          "Content-Length": buffer.length,
        },
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(body);
          } else {
            reject(new Error(`Upload ${objectName} failed (HTTP ${res.statusCode}): ${body}`));
          }
        });
      },
    );
    req.on("error", reject);
    req.write(buffer);
    req.end();
  });
}

async function fetchExistingManifest() {
  try {
    const res = await fetch(
      `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/version.json?t=${Date.now()}`,
    );
    if (res.ok) return await res.json();
  } catch {
    // First-time manifest creation
  }
  return {};
}

function readGradleNativeVersion() {
  try {
    const gradle = fs.readFileSync(path.resolve(__dirname, "../android/app/build.gradle"), "utf8");
    const codeMatch = gradle.match(/versionCode\s+(\d+)/);
    const nameMatch = gradle.match(/versionName\s+"([^"]+)"/);
    return {
      nativeVersionCode: codeMatch ? Number.parseInt(codeMatch[1], 10) : 1,
      nativeVersion: nameMatch ? nameMatch[1] : "1.0",
    };
  } catch {
    return { nativeVersionCode: 1, nativeVersion: "1.0" };
  }
}

async function main() {
  const serviceKey = loadServiceKey();
  if (!serviceKey) {
    console.error("SUPABASE_SERVICE_ROLE_KEY is required in .env or environment.");
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../package.json"), "utf8"));
  const bundleVersion = pkg.version || "2.0.5";
  const notesArg = process.argv.find((a) => a.startsWith("--notes="));
  const releaseNotes = notesArg ? notesArg.slice("--notes=".length) : "OTA web bundle update";

  console.log(`Building mobile SPA bundle (v${bundleVersion})...`);
  execSync("npx vite build --config vite.mobile.config.ts", {
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  });

  const clientDir = path.resolve(__dirname, "../dist/client");
  const stagingDir = path.resolve(__dirname, "../dist/ota_staging");
  const zipPath = path.resolve(__dirname, "../dist/bundle.zip");
  if (fs.existsSync(stagingDir)) fs.rmSync(stagingDir, { recursive: true, force: true });
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  fs.cpSync(clientDir, stagingDir, { recursive: true });
  // Exclude heavy static assets already bundled in the APK so OTA downloads stay small (~1-2 MB)
  for (const rel of ["mediapipe", "smart-attendance-overview.png", "app-courses-preview.jpg"]) {
    const target = path.join(stagingDir, rel);
    if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
  }

  console.log("Creating lightweight bundle.zip from dist/ota_staging...");
  if (process.platform === "win32") {
    execSync(
      `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${stagingDir}', '${zipPath}', [System.IO.Compression.CompressionLevel]::Optimal, $false)"`,
      { stdio: "inherit" },
    );
  } else {
    execSync(`cd "${stagingDir}" && zip -rq "${zipPath}" .`, { stdio: "inherit" });
  }
  fs.rmSync(stagingDir, { recursive: true, force: true });

  const zipBuffer = fs.readFileSync(zipPath);
  const sizeMB = (zipBuffer.length / (1024 * 1024)).toFixed(2);
  console.log(`Uploading bundle.zip (${sizeMB} MB) to Supabase Storage...`);
  await uploadObject("bundle.zip", zipBuffer, "application/zip", serviceKey);

  const existing = await fetchExistingManifest();
  const gradle = readGradleNativeVersion();
  const manifest = {
    bundleVersion,
    bundleUrl: `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/bundle.zip`,
    nativeVersion: existing.nativeVersion || gradle.nativeVersion,
    nativeVersionCode: existing.nativeVersionCode || gradle.nativeVersionCode,
    apkUrl:
      existing.apkUrl ||
      `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/smart-attendance.apk`,
    releaseNotes,
    mandatory: false,
    publishedAt: new Date().toISOString(),
  };

  console.log("Uploading version.json manifest...");
  await uploadObject(
    "version.json",
    Buffer.from(JSON.stringify(manifest, null, 2)),
    "application/json",
    serviceKey,
  );

  console.log("\n======================================================");
  console.log(`OTA Release v${bundleVersion} published!`);
  console.log(`Manifest: ${manifest.bundleUrl.replace("bundle.zip", "version.json")}`);
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
