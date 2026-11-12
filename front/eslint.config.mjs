import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintPluginQuery from "@tanstack/eslint-plugin-query";

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,

    globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),

    {
        files: ["src/**/*.{js,ts,jsx,tsx}"],
        plugins: {
            "@tanstack/query": eslintPluginQuery,
        },
        rules: {
            eqeqeq: "error",
            "no-var": "error",
            "no-console": "off",
            "require-await": "warn",
            "no-unused-vars": "off",
            "no-duplicate-imports": "warn",
            "array-callback-return": "warn",
            "react-hooks/exhaustive-deps": "warn",
            "react-hooks/set-state-in-effect": "off",
            "@tanstack/query/exhaustive-deps": "warn",
            "@tanstack/query/stable-query-client": "off",
            "@typescript-eslint/no-unused-vars": "warn",
            "@typescript-eslint/no-explicit-any": "warn",
        },
    },
]);

export default eslintConfig;
