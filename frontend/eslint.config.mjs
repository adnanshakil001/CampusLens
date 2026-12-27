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
    // Generated / local evidence and test output (gitignored artifacts).
    "artifacts/**",
    "playwright-report/**",
    "test-results/**",
  ]),
  {
    // Frozen contract files (see plan.md §1.3 / §5.1): kept byte-for-byte
    // unchanged from the baseline, so lint rules they predate are relaxed here
    // instead of editing the files themselves.
    files: [
      "src/lib/api.ts",
      "src/types/**/*.d.ts",
      "src/app/api/**/*.ts",
    ],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "no-unused-vars": "off",
    },
  },
]);

export default eslintConfig;
