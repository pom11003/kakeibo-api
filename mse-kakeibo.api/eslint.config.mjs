import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";

export default defineConfig([
  // JS 基本ルール
  js.configs.recommended,

  // TypeScript 推奨ルール
  ...tseslint.configs.recommended,

  // Node API 用の設定
  {
    files: ["**/*.{js,ts}"],
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // consoleログは使う
      "no-console": "off",

      // 未使用変数は warn に
      "@typescript-eslint/no-unused-vars": ["warn"],

      // Promise の取りこぼし防止
      "@typescript-eslint/no-floating-promises": "error",
    },
  },

  // Prettier と競合する ESLint ルールを無効化（必ず最後）
  eslintConfigPrettier,
]);
