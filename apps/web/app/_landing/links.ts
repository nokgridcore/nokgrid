// The landing page's own address: metadata, canonical URL, robots and sitemap.
export const SITE_URL = "https://nokgrid.vercel.app";

// One place for every outbound link on the landing page.
export const LINKS = {
  docs: "https://docs.nokgrid.com/",
  install:
    "https://docs.nokgrid.com/?path=/docs/getting-started-installation-for-developers--docs",
  tokensDocs:
    "https://docs.nokgrid.com/?path=/docs/foundations-overview--docs",
  github: "https://github.com/nokgridcore/nokgrid",
  license: "https://github.com/nokgridcore/nokgrid/blob/main/LICENSE",
  npmUi: "https://www.npmjs.com/package/@nokgridcore/ui",
  npmTokens: "https://www.npmjs.com/package/@nokgridcore/tokens",
  figmaLibrary:
    "https://www.figma.com/community/file/1692201162310521890/nokgridcore-v1",
} as const;

export const INSTALL_PACKAGE = "@nokgridcore/ui";
