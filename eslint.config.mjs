import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agents, skills, docs scripts:
    ".agents/**",
    "skills/**",
    "archive/**",
    "scripts/**",
    // Local scratch (legacy one-off scripts, screenshots): not product code.
    "_scratch/**",
  ]),
]);

export default eslintConfig;
