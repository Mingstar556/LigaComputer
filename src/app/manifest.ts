import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Liga computer",
    short_name: "Liga PC",
    description: "Hardware, PCs, Networking, Printers & Software Licenses in Cambodia",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#f97316",
    icons: [
      {
        src: "/images/liga-logo.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}
