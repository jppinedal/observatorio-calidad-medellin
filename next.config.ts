import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // sitio estático: sin servidor ni funciones
  trailingSlash: true, // /mortalidad/index.html funciona en cualquier alojamiento estático
  images: { unoptimized: true },
};

export default nextConfig;
