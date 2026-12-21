import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:4000";

// Inside the npm-workspaces monorepo, dependencies are hoisted into the parent folder. Since the
// client has its own git repo, Next would otherwise stop looking at the repo boundary and fail to
// find `next`. When the client is installed on its own (own node_modules), it is its own root.
const here = process.cwd();
const root = existsSync(path.join(here, "node_modules", "next", "package.json")) ? here : path.resolve(here, "..");

const nextConfig: NextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  // The browser only talks to the Next origin, so the auth cookie stays first-party.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
