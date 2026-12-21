import type { NextConfig } from 'next';
// Next.js only generates the HTML. scripts/optimize.mjs then removes its runtime, and the host serves the files in out/.
// Redirects, headers and image settings are in vercel.json, written by scripts/vercel-config.mjs, and copied to out/serve.json by scripts/host.mjs.
const config: NextConfig = { output: 'export', trailingSlash: true };
export default config;
