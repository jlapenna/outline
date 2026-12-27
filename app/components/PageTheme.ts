import { useEffect } from "react";
import { useTheme } from "styled-components";

/**
 * Synchronizes browser page colors with the active application theme.
 *
 * @returns null.
 */
export default function PageTheme() {
  const theme = useTheme();
  const { background, isDark } = theme;

  useEffect(() => {
    // theme-color adjusts the browser chrome for installed PWAs
    const themeElements = document.querySelectorAll('meta[name="theme-color"]');

    // color-scheme controls user-agent controls, scrollbars and the page canvas
    const colorSchemeElement = document.querySelector(
      'meta[name="color-scheme"]'
    );

    // manifest controls installed PWA / WebAPK splash and theme colors
    const manifestElement = document.querySelector('link[rel="manifest"]');

    // wider page background beyond the React root
    if (document.body) {
      document.body.style.background = background;
    }
    themeElements.forEach((element) => {
      element.setAttribute("content", background);
    });
    colorSchemeElement?.setAttribute("content", isDark ? "dark" : "light");

    if (manifestElement) {
      const normalizedBackground = background.toLowerCase();
      const manifestTheme = isDark
        ? normalizedBackground === "#000" || normalizedBackground === "#000000"
          ? "black"
          : "dark"
        : "light";
      manifestElement.setAttribute(
        "href",
        `/static/manifest.webmanifest?theme=${manifestTheme}`
      );
    }
  }, [background, isDark]);

  return null;
}
