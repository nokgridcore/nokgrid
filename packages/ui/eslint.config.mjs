import storybook from "eslint-plugin-storybook";

import { config } from "@nokgridcore/eslint-config/react-internal";

/** @type {import("eslint").Linter.Config[]} */
export default [
  { ignores: ["dist/**", "storybook-static/**"] },
  ...config,
  ...storybook.configs["flat/recommended"],
];
