# Base UI and Tailwind for the shared components

The search field and the buttons use Base UI for behavior and accessibility. Tailwind gives them the brand styles. Base UI ships no styles, so no library styles compete with the Figma design.

Only `src/shared/ui/` can import Base UI, and ESLint rejects the import anywhere else. If we replace the library, only that folder changes. The card, the price, the messages, and the breadcrumb are semantic HTML because they have no complex interaction.

## Base UI

The numbers come from the project specification, which recorded them on December 24, 2026.

| Criterion                                                                    | Base UI (chosen)                                                                                                               | Radix                                 | React Aria Components                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | -------------------------------------------------- |
| ⭐ Commits in the last 90 days, without bots, as a sign of long-term support | **303**                                                                                                                        | 161                                   | 215                                                |
| Parts of the search field that the library already solves                    | ⚠️ The input and its label. The clear button is our own code. _Mitigation:_ a test covers the clear button.                    | Nothing specific to a search field.   | **A search field that includes the clear button.** |
| Time in production of the stable version                                     | ⚠️ One year, since December 2025, so unresolved bugs are more likely. _Mitigation:_ only `src/shared/ui/` imports the library. | **The longest history of the three.** | More than Base UI and less than Radix.             |

## Tailwind

`src/app/globals.css` defines the Figma variables as Tailwind tokens and keeps their names. For example, `Spacing/2xs` is `p-2xs` and `Colors/Accent/600` is `bg-accent-600`. The file removes the default colors, text sizes, fonts, and radii of Tailwind, so `bg-red-500` generates no style.

The spacing, radius, and type scales are complete. The colors are only the ones that the two views use, with the value that the Figma inspector shows on each element. The labels in the Foundations page are not reliable: `Neutral/1000` has the label `#333333`, but its value is `#111111`. Before you add a color, read its value from an element.

## Fonts

The Nunito and DM Sans files are in `src/app/fonts/` and `next/font/local` loads them. `next/font/google` downloads the files during the build, so a network failure would break CI.
