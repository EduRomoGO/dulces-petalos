# Tailwind with the Figma variables as tokens

The styles use Tailwind, and `src/app/globals.css` defines the Figma variables as its tokens. A developer reads a name in Figma and writes the same name in the code. For example, `Spacing/2xs` is `p-2xs` and `Colors/Accent/600` is `bg-accent-600`.

The file removes the default colors, text sizes, fonts, and radii of Tailwind, so `bg-red-500` generates no style.

The spacing, radius, and type scales are complete. The colors are only the ones that the two views use, with the value that the Figma inspector shows on each element. In the Foundations page, the label of `Neutral/1000` says `#333333`, but the inspector shows `#111111` on the elements that use it. The token follows the elements. Before you add a color, read its value from an element.

## Contrast

The border and the magnifying glass of the search field use `Neutral/600`, not the colors in Figma. WCAG 2.2 AA requires a contrast of 3:1 for the parts that identify a control ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), and the colors in Figma do not reach it. `Neutral/600` is the lightest gray of the Figma palette that does.

| Part of the search field       | Color in Figma          | Contrast in Figma | Contrast with `Neutral/600` (`#8E8E8E`) |
| ------------------------------ | ----------------------- | ----------------- | --------------------------------------- |
| Border, against the page       | `Neutral/400` `#BBBBBB` | 1.82:1            | 3.11:1                                  |
| Border, against the field      | `Neutral/400` `#BBBBBB` | 1.92:1            | 3.28:1                                  |
| Magnifying glass, on the field | `Neutral/500` `#A4A4A4` | 2.49:1            | 3.28:1                                  |

The text colors in Figma meet the 4.5:1 that WCAG requires for text. The lowest is `Neutral/800` on the page background, with 5.97:1. The automatic checks measure the contrast of text only, so calculate the contrast of a new border or icon by hand.
