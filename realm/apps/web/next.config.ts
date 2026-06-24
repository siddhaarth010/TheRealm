import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'app.thebetatesters.xyz', 
    'thebetatesters.xyz',
    'app.betatesters.com',
    'betatesters.com'
  ]
};

export default nextConfig;
