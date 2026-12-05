import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Turkish UI copy contains many apostrophes; raw ' in JSX text renders fine.
    rules: { "react/no-unescaped-entities": "off" },
  },
  {
    // These read a client-only source (matchMedia / localStorage) on mount and
    // must setState after hydration to avoid a hydration mismatch.
    files: [
      "src/components/site/RevealSection.tsx",
      "src/components/admin/CollapsibleCard.tsx",
    ],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Project ignores:
    "src/generated/**",
    ".claude/**",
    ".windsurf/**",
    ".agents/**",
  ]),
]);

export default eslintConfig;
