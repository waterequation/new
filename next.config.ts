import type { NextConfig } from 'next';
// Next.js only generates the HTML. scripts/optimize.mjs then removes its runtime, and Vercel serves the files in out/.
// Redirects, headers and image settings are in vercel.json, written by scripts/vercel-config.mjs.
const config: NextConfig = { output: 'export', trailingSlash: true };
export default config;
