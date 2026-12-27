import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ThemeProvider } from "styled-components";
import {
  buildDarkTheme,
  buildLightTheme,
  buildPitchBlackTheme,
} from "@shared/styles/theme";
import PageTheme from "./PageTheme";

describe("PageTheme", () => {
  let container: HTMLDivElement;
  let root: Root;
  let themeColorMeta: HTMLMetaElement;
  let colorSchemeMeta: HTMLMetaElement;
  let manifestLink: HTMLLinkElement;

  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    container = document.createElement("div");
    root = createRoot(container);

    themeColorMeta = document.createElement("meta");
    themeColorMeta.setAttribute("name", "theme-color");
    document.head.appendChild(themeColorMeta);

    colorSchemeMeta = document.createElement("meta");
    colorSchemeMeta.setAttribute("name", "color-scheme");
    document.head.appendChild(colorSchemeMeta);

    manifestLink = document.createElement("link");
    manifestLink.setAttribute("rel", "manifest");
    manifestLink.setAttribute("href", "/static/manifest.webmanifest");
    document.head.appendChild(manifestLink);
  });

  afterEach(() => {
    act(() => root.unmount());
    themeColorMeta.remove();
    colorSchemeMeta.remove();
    manifestLink.remove();
    vi.unstubAllGlobals();
  });

  it("syncs meta tags and manifest link across light, dark, and pitch-black themes", async () => {
    await act(async () => {
      root.render(
        <ThemeProvider theme={buildLightTheme({})}>
          <PageTheme />
        </ThemeProvider>
      );
    });

    expect(themeColorMeta.getAttribute("content")).toBe("#FFFFFF");
    expect(colorSchemeMeta.getAttribute("content")).toBe("light");
    expect(manifestLink.getAttribute("href")).toBe(
      "/static/manifest.webmanifest?theme=light"
    );

    await act(async () => {
      root.render(
        <ThemeProvider theme={buildDarkTheme({})}>
          <PageTheme />
        </ThemeProvider>
      );
    });

    expect(themeColorMeta.getAttribute("content")).toBe("#111319");
    expect(colorSchemeMeta.getAttribute("content")).toBe("dark");
    expect(manifestLink.getAttribute("href")).toBe(
      "/static/manifest.webmanifest?theme=dark"
    );

    await act(async () => {
      root.render(
        <ThemeProvider theme={buildPitchBlackTheme({})}>
          <PageTheme />
        </ThemeProvider>
      );
    });

    expect(themeColorMeta.getAttribute("content")).toBe("#000");
    expect(colorSchemeMeta.getAttribute("content")).toBe("dark");
    expect(manifestLink.getAttribute("href")).toBe(
      "/static/manifest.webmanifest?theme=black"
    );
  });
});
