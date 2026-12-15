import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CALL IT",
    short_name: "CALL IT",
    description: "Read the call. Make yours. A daily game of real trader calls.",
    start_url: "/",
    display: "standalone",
    background_color: "#F2EDDF",
    theme_color: "#F2EDDF",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
