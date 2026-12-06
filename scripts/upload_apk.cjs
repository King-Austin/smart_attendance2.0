const https = require("https");
const fs = require("fs");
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
  } catch (e) {
    console.error("Error loading .env file:", e.message);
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

function readGradleNativeVersion() {
  const gradle = fs.readFileSync(path.resolve(__dirname, "../android/app/build.gradle"), "utf8");
  const codeMatch = gradle.match(/versionCode\s+(\d+)/);
  const nameMatch = gradle.match(/versionName\s+"([^"]+)"/);
  return {
    nativeVersionCode: codeMatch ? Number.parseInt(codeMatch[1], 10) : 1,
    nativeVersion: nameMatch ? nameMatch[1] : "1.0",
  };
}

async function fetchExistingManifest() {
  try {
    const res = await fetch(
      `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/version.json?t=${Date.now()}`,
    );
    if (res.ok) return await res.json();
  } catch {
    // Ignore if manifest does not exist yet
  }
  return {};
}

async function main() {
  const serviceKey = loadServiceKey();
  if (!serviceKey) {
    console.error("SUPABASE_SERVICE_ROLE_KEY is required in .env");
    process.exit(1);
  }

  const apkPath = path.resolve(__dirname, "../android/app/build/outputs/apk/debug/app-debug.apk");
  if (!fs.existsSync(apkPath)) {
    console.error("APK not found at:", apkPath);
    console.log("Run `npm run build:apk` or `gradlew assembleDebug` first.");
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(apkPath);
  const fileSizeMB = (fileBuffer.length / (1024 * 1024)).toFixed(2);
  console.log(`Uploading ${fileSizeMB} MB APK to Supabase Storage ('${BUCKET}')...`);
  await uploadObject(
    "smart-attendance.apk",
    fileBuffer,
    "application/vnd.android.package-archive",
    serviceKey,
  );

  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../package.json"), "utf8"));
  const gradle = readGradleNativeVersion();
  const existing = await fetchExistingManifest();
  const manifest = {
    bundleVersion: existing.bundleVersion || pkg.version || "2.0.5",
    bundleUrl:
      existing.bundleUrl ||
      `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/bundle.zip`,
    nativeVersion: gradle.nativeVersion,
    nativeVersionCode: gradle.nativeVersionCode,
    apkUrl: `https://${SUPABASE_HOST}/storage/v1/object/public/${BUCKET}/smart-attendance.apk`,
    releaseNotes:
      existing.releaseNotes || "Includes Capacitor OTA auto-updater and indoor lighting fix",
    mandatory: false,
    publishedAt: new Date().toISOString(),
  };

  console.log("Syncing version.json manifest with native APK version...");
  await uploadObject(
    "version.json",
    Buffer.from(JSON.stringify(manifest, null, 2)),
    "application/json",
    serviceKey,
  );

  console.log("\n======================================================");
  console.log(`SUCCESS! APK v${gradle.nativeVersion} (Build ${gradle.nativeVersionCode}) IS LIVE:`);
  console.log(manifest.apkUrl);
  console.log("======================================================\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
