import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabase = supabaseUrl ? new URL(supabaseUrl) : null;

const nextConfig: NextConfig = {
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
