import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LifeOS — Personal Development",
    short_name: "LifeOS",
    description: "Build steady progress across the areas that matter.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0e12",
    theme_color: "#0d0e12",
    icons: [
      { src: "/lifeos-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/lifeos-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
