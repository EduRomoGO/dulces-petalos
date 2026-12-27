import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/nextjs-vite";
import { fontVariables } from "../src/app/fonts";
import "../src/app/globals.css";

// Stories render without the root layout, which sets these on <html>.
document.documentElement.lang = "es";
document.documentElement.classList.add(...fontVariables);

export default definePreview({
  addons: [addonA11y()],
  parameters: {
    a11y: { test: "error" },
  },
});
