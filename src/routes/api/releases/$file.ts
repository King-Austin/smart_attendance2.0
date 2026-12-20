import { createFileRoute } from "@tanstack/react-router";

const SUPABASE_RELEASES_BASE =
  "https://jtezcxkjjrrzqakrfukf.supabase.co/storage/v1/object/public/app-releases";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const Route = createFileRoute("/api/releases/$file")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
      GET: async ({ params }) => {
        const file = params.file;

        if (file === "smart-attendance.apk") {
          return Response.redirect(`${SUPABASE_RELEASES_BASE}/smart-attendance.apk`, 302);
        }

        if (file === "version.json") {
          const upstream = await fetch(`${SUPABASE_RELEASES_BASE}/version.json?t=${Date.now()}`, {
            cache: "no-store",
          });
          if (!upstream.ok) {
            return new Response(JSON.stringify({ error: "Manifest unavailable" }), {
              status: upstream.status,
              headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
            });
          }
          const manifest = (await upstream.json()) as Record<string, unknown>;
          const proxied = {
            ...manifest,
            bundleUrl: "https://smart-attendance-unizik.vercel.app/api/releases/bundle.zip",
            apkUrl: "https://smart-attendance-unizik.vercel.app/api/releases/smart-attendance.apk",
          };
          return new Response(JSON.stringify(proxied), {
            status: 200,
            headers: {
              ...CORS_HEADERS,
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            },
          });
        }

        if (file === "bundle.zip") {
          const upstream = await fetch(`${SUPABASE_RELEASES_BASE}/bundle.zip?t=${Date.now()}`, {
            cache: "no-store",
          });
          if (!upstream.ok || !upstream.body) {
            return new Response("Bundle unavailable", { status: upstream.status || 502 });
          }
          const headers = new Headers({
            ...CORS_HEADERS,
            "Content-Type": "application/zip",
            "Content-Disposition": 'attachment; filename="bundle.zip"',
            "Cache-Control": "no-store",
          });
          const len = upstream.headers.get("content-length");
          if (len) headers.set("Content-Length", len);
          return new Response(upstream.body, { status: 200, headers });
        }

        return new Response("Not found", { status: 404 });
      },
    },
  },
});
