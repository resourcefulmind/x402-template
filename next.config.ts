import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    PRIVATE_KEY: process.env.PRIVATE_KEY,
    CDP_API_KEY_ID: process.env.CDP_API_KEY_ID,
    CDP_API_KEY_SECRET: process.env.CDP_API_KEY_SECRET,
  },
};

export default nextConfig;
