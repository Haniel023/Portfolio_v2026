import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabase = supabaseUrl ? new URL(supabaseUrl) : null;

const nextConfig: NextConfig = {
  // Always put the page's tags in <head>. Otherwise the studio's are sent late, in
  // the body, where phones don't find the manifest and can't install the app.
  htmlLimitedBots: /.*/,
  outputFileTracingIncludes: {
    "/**": ["./data/**"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      ...(supabase
        ? [
            {
              protocol: supabase.protocol === "http:" ? ("http" as const) : ("https" as const),
              hostname: supabase.hostname,
              port: supabase.port,
              pathname: "/storage/v1/object/public/media/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
