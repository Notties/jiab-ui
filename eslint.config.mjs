import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: "apps/docs" } } },
  {
    // the library must work in any React app
    files: ["packages/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [{ group: ["next", "next/*"], message: "packages/* must not depend on Next.js." }] }] },
  },
  globalIgnores(["**/.next/**", "**/node_modules/**", "**/next-env.d.ts"]),
]);
