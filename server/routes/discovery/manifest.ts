import { unicodeCLDRtoISO639 } from "@shared/utils/date";
import env from "@server/env";

/** Options used to build the Web App Manifest. */
export interface ManifestOptions {
  theme?: string;
  prefersColorScheme?: string;
  mobile?: boolean;
}

/** An icon descriptor in the Web App Manifest. */
export interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

/** The Web App Manifest document structure. */
export interface WebAppManifest {
  id: string;
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  display: string;
  lang: string;
  background_color: string;
  theme_color: string;
  color_scheme_dark: {
    background_color: string;
    theme_color: string;
  };
  icons: ManifestIcon[];
}

/**
 * Builds the Web App Manifest JSON payload with splash and theme colors
 * matching the active or OS-preferred color scheme.
 *
 * @param options theme override and client-hint preferences from the request.
 * @returns the Web App Manifest object.
 */
export function manifestResponse(
  options: ManifestOptions = {}
): WebAppManifest {
  const { color, darkColor } = resolveManifestColors(options);
  const cdnUrl = env.CDN_URL ?? "";

  return {
    id: "/",
    name: env.APP_NAME,
    short_name: env.APP_NAME,
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: unicodeCLDRtoISO639(env.DEFAULT_LANGUAGE),
    background_color: color,
    theme_color: color,
    color_scheme_dark: {
      background_color: darkColor,
      theme_color: darkColor,
    },
    icons: [
      {
        src: `${cdnUrl}/images/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: `${cdnUrl}/images/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: `${cdnUrl}/images/icon-maskable-192.png`,
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: `${cdnUrl}/images/icon-maskable-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: `${cdnUrl}/images/icon-maskable-1024.png`,
        sizes: "1024x1024",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: `${cdnUrl}/images/icon-monochrome-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "monochrome",
      },
      {
        src: `${cdnUrl}/images/icon-monochrome-1024.png`,
        sizes: "1024x1024",
        type: "image/png",
        purpose: "monochrome",
      },
    ],
  };
}

const LIGHT_COLOR = "#FFFFFF";
const DARK_COLOR = "#111319";
const PITCH_BLACK_COLOR = "#000000";

function resolveManifestColors(options: ManifestOptions): {
  color: string;
  darkColor: string;
} {
  const darkColor =
    options.theme === "black" || (options.theme !== "dark" && options.mobile)
      ? PITCH_BLACK_COLOR
      : DARK_COLOR;

  if (options.theme === "black") {
    return { color: PITCH_BLACK_COLOR, darkColor };
  }

  if (options.theme === "dark") {
    return { color: DARK_COLOR, darkColor };
  }

  if (options.theme === "light") {
    return { color: LIGHT_COLOR, darkColor };
  }

  if (options.prefersColorScheme?.toLowerCase() === "dark") {
    return {
      color: options.mobile ? PITCH_BLACK_COLOR : DARK_COLOR,
      darkColor,
    };
  }

  return { color: LIGHT_COLOR, darkColor };
}
