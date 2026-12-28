# Tailwind with the Figma variables as tokens

The styles use Tailwind, and `src/app/globals.css` defines the Figma variables as its tokens. A developer reads a name in Figma and writes the same name in the code. For example, `Spacing/2xs` is `p-2xs` and `Colors/Accent/600` is `bg-accent-600`.

The file removes the default colors, text sizes, fonts, radii, and shadows of Tailwind, so `bg-red-500` generates no style.

The spacing, radius, and type scales are complete. The colors are only the ones that the two views use, with the value that the Figma inspector shows on each element. In the Foundations page, the label of `Neutral/1000` says `#333333`, but the inspector shows `#111111` on the elements that use it. The token follows the elements. Before you add a color, read its value from an element.
