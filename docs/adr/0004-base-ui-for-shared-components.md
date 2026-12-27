# Base UI for the shared components

The search field and the buttons use Base UI for behavior and accessibility. Base UI ships no styles, so no library styles compete with the [Figma tokens](0003-tailwind-with-figma-tokens.md).

Only `src/shared/ui/` can import Base UI, and ESLint rejects the import anywhere else. If we replace the library, only that folder changes. The card, the price, the messages, and the breadcrumb are semantic HTML because they have no complex interaction.

## Considered options

The numbers come from the project specification, which recorded them on December 24, 2026.

| Criterion                                                                    | Base UI (chosen)                                                                                                               | Radix                                 | React Aria Components                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | -------------------------------------------------- |
| ⭐ Commits in the last 90 days, without bots, as a sign of long-term support | **303**                                                                                                                        | 161                                   | 215                                                |
| Parts of the search field that the library already solves                    | ⚠️ The input and its label. The clear button is our own code. _Mitigation:_ a test covers the clear button.                    | Nothing specific to a search field.   | **A search field that includes the clear button.** |
| Time in production of the stable version                                     | ⚠️ One year, since December 2025, so unresolved bugs are more likely. _Mitigation:_ only `src/shared/ui/` imports the library. | **The longest history of the three.** | More than Base UI and less than Radix.             |
