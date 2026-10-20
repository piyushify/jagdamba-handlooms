import type { NextConfig } from "next";

// 4mb lets the admin upload product photos (Vercel's own request limit is about 4.5mb).
const config: NextConfig = { experimental: { serverActions: { bodySizeLimit: "4mb" } } };
export default config;
