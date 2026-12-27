import { getTestServer } from "@server/test/support";
import { manifestResponse } from "./manifest";

const server = getTestServer();

describe("/static/manifest.webmanifest", () => {
  it("returns light colors by default with revalidation cache headers", async () => {
    const res = await server.get("/static/manifest.webmanifest");
    const body = await res.json();

    expect(res.status).toEqual(200);
    expect(res.headers.get("content-type")).toContain(
      "application/manifest+json"
    );
    expect(res.headers.get("cache-control")).toEqual("public, no-cache");
    expect(res.headers.get("vary")).toContain("Sec-CH-Prefers-Color-Scheme");
    expect(res.headers.get("accept-ch")).toEqual("Sec-CH-Prefers-Color-Scheme");
    expect(body).toMatchObject({
      id: "/",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#FFFFFF",
      theme_color: "#FFFFFF",
      color_scheme_dark: {
        background_color: "#111319",
        theme_color: "#111319",
      },
    });
  });

  it("returns pitch-black splash colors when Android OS is in dark mode on mobile", async () => {
    const res = await server.get("/static/manifest.webmanifest", {
      headers: {
        "Sec-CH-Prefers-Color-Scheme": "dark",
        "Sec-CH-UA-Mobile": "?1",
      },
    });
    const body = await res.json();

    expect(res.status).toEqual(200);
    expect(body.background_color).toEqual("#000000");
    expect(body.theme_color).toEqual("#000000");
    expect(body.color_scheme_dark).toEqual({
      background_color: "#000000",
      theme_color: "#000000",
    });
  });

  it("falls back to mobile User-Agent when Sec-CH-UA-Mobile is absent", async () => {
    const res = await server.get("/static/manifest.webmanifest", {
      headers: {
        "Sec-CH-Prefers-Color-Scheme": "dark",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
      },
    });
    const body = await res.json();

    expect(res.status).toEqual(200);
    expect(body.background_color).toEqual("#000000");
    expect(body.theme_color).toEqual("#000000");
  });

  it("returns dark desktop/tablet splash colors when OS is dark and device is not mobile", async () => {
    const res = await server.get("/static/manifest.webmanifest", {
      headers: {
        "Sec-CH-Prefers-Color-Scheme": "dark",
        "Sec-CH-UA-Mobile": "?0",
      },
    });
    const body = await res.json();

    expect(res.status).toEqual(200);
    expect(body.background_color).toEqual("#111319");
    expect(body.theme_color).toEqual("#111319");
  });

  it("honors explicit ?theme= query parameter over OS client hints", async () => {
    const lightOverride = await server.get(
      "/static/manifest.webmanifest?theme=light",
      {
        headers: {
          "Sec-CH-Prefers-Color-Scheme": "dark",
          "Sec-CH-UA-Mobile": "?1",
        },
      }
    );
    expect(await lightOverride.json()).toMatchObject({
      background_color: "#FFFFFF",
      theme_color: "#FFFFFF",
    });

    const darkOverride = await server.get(
      "/static/manifest.webmanifest?theme=dark",
      {
        headers: {
          "Sec-CH-Prefers-Color-Scheme": "light",
        },
      }
    );
    expect(await darkOverride.json()).toMatchObject({
      background_color: "#111319",
      theme_color: "#111319",
    });

    const blackOverride = await server.get(
      "/static/manifest.webmanifest?theme=black",
      {
        headers: {
          "Sec-CH-Prefers-Color-Scheme": "light",
        },
      }
    );
    expect(await blackOverride.json()).toMatchObject({
      background_color: "#000000",
      theme_color: "#000000",
    });
  });

  it("builds expected icon descriptors in manifestResponse", () => {
    const manifest = manifestResponse({ theme: "dark" });

    expect(manifest.icons).toHaveLength(7);
    expect(manifest.icons).toContainEqual({
      src: "/images/icon-maskable-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    });
  });
});
