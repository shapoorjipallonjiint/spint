import type { NextConfig } from "next";

// SEO URL changes: old URL -> new URL, served as a 301 for the English page and its /ar twin
const URL_CHANGES: [string, string][] = [
  // ["/services/water", "/services/water-systems"],
  // ["/projects/king-s-college-hospital-dubai", "/projects/kings-college-hospital-dubai"],
  // ["/projects/4-000-apartments", "/projects/4000-apartments"],
  ["/services/%5Bobject%20Object%5D", "/"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...URL_CHANGES.flatMap(([from, to]) => [
        { source: from, destination: to, statusCode: 301 as const },
        { source: `/ar${from}`, destination: `/ar${to}`, statusCode: 301 as const },
      ]),
      // broken "/services/[object Object]" URL that was indexed -> home page
      { source: "/services/:broken(\\[object(?:%20| )Object\\]|%5Bobject%20Object%5D)", destination: "/", statusCode: 301 as const },
      { source: "/ar/services/:broken(\\[object(?:%20| )Object\\]|%5Bobject%20Object%5D)", destination: "/ar", statusCode: 301 as const },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dl.dropboxusercontent.com",
      },
    ],
  },
};

export default nextConfig;
