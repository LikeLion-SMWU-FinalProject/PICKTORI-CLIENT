import type { NextConfig } from 'next';
import { networkInterfaces } from 'node:os';

const lanAddresses = Object.values(networkInterfaces())
  .flatMap((list) => list ?? [])
  .filter((net) => net.family === 'IPv4' && !net.internal)
  .map((net) => net.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: lanAddresses,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
