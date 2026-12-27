import { fileURLToPath } from "node:url";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";

// Each layer can import its own files and the layers listed here. Pages
// (src/app) have no entry because they can import every layer.
const allowedImports = {
  "./api": ["./features/products/model"],
  "./features/products/model": [],
  "./features/products/ui": ["./features/products/model", "./shared/ui"],
  "./shared/ui": [],
};

const layerZones = Object.entries(allowedImports).map(([layer, allowed]) => ({
  target: `./src/${layer}`,
  from: "./src",
  except: [layer, ...allowed],
  message: "See the layers in docs/adr/0002-layers-with-one-way-imports.md.",
}));

export default defineConfig([
  includeIgnoreFile(fileURLToPath(new URL(".gitignore", import.meta.url))),
  nextVitals,
  nextTypeScript,
  // eslint-config-next registers this plugin but enables only six of its rules.
  { rules: jsxA11y.flatConfigs.recommended.rules },
  {
    rules: {
      "import/no-restricted-paths": [
        "error",
        { basePath: import.meta.dirname, zones: layerZones },
      ],
    },
  },
  {
    files: ["src/**"],
    ignores: ["src/shared/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@base-ui/react", "@base-ui/react/*"],
              message:
                "Use a component from src/shared/ui. See docs/adr/0004-base-ui-for-shared-components.md.",
            },
          ],
        },
      ],
    },
  },
  prettier,
]);
