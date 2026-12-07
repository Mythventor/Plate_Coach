import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Plate Coach",
    short_name: "Plate Coach",
    description: "Eat like a pro. No chef required.",
    start_url: "/home",
    display: "standalone",
    background_color: "#f8faf5",
    theme_color: "#16a34a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
