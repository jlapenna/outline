import Router from "@koa/router";
import { Day } from "@shared/utils/time";
import type { AppContext } from "@server/types";
import { manifestResponse } from "./manifest";
import { opensearchResponse } from "./opensearch";
import { robotsResponse } from "./robots";
import mcp from "./mcp";

const router = new Router<Record<string, never>, AppContext>();

router.get("/robots.txt", (ctx) => {
  ctx.body = robotsResponse();
});

router.get("/opensearch.xml", (ctx) => {
  ctx.type = "text/xml";
  ctx.response.set("Cache-Control", `public, max-age=${7 * Day.seconds}`);
  ctx.body = opensearchResponse(ctx.request.URL.origin);
});

router.get("/static/manifest.webmanifest", (ctx) => {
  const theme =
    typeof ctx.query.theme === "string" ? ctx.query.theme : undefined;
  const prefersColorScheme = ctx.get("Sec-CH-Prefers-Color-Scheme");
  const mobileHint = ctx.get("Sec-CH-UA-Mobile");
  const mobile =
    mobileHint === "?1" ||
    (mobileHint === "" && Boolean(ctx.userAgent?.isMobile));

  ctx.type = "application/manifest+json";
  ctx.response.set("Cache-Control", "public, no-cache");
  ctx.response.set(
    "Vary",
    "Sec-CH-Prefers-Color-Scheme, Sec-CH-UA-Mobile, User-Agent"
  );
  ctx.body = manifestResponse({
    theme,
    prefersColorScheme,
    mobile,
  });
});

router.use(mcp.routes());

export default router;
