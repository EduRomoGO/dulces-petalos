import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const colors = [
  { name: "Neutral/100", className: "bg-neutral-100" },
  { name: "Neutral/200", className: "bg-neutral-200" },
  { name: "Neutral/400", className: "bg-neutral-400" },
  { name: "Neutral/500", className: "bg-neutral-500" },
  { name: "Neutral/800", className: "bg-neutral-800" },
  { name: "Neutral/1000", className: "bg-neutral-1000" },
  { name: "Accent/600", className: "bg-accent-600" },
];

const textStyles = [
  { name: "H1", className: "font-heading text-h1" },
  { name: "H2", className: "font-heading text-h2" },
  { name: "H3", className: "font-heading text-h3" },
  { name: "H4", className: "font-heading text-h4" },
  { name: "H5", className: "font-heading text-h5" },
  { name: "H6", className: "font-heading text-h6" },
  { name: "B1", className: "font-body text-b1" },
  { name: "B2", className: "font-body text-b2" },
  { name: "B3", className: "font-body text-b3" },
  { name: "B4", className: "font-body text-b4" },
];

const meta = preview.meta({ title: "Design tokens" });

export const Colors = meta.story({
  render: () => (
    <ul className="flex flex-wrap gap-s">
      {colors.map(({ name, className }) => (
        <li key={name}>
          <div
            data-testid={name}
            className={`size-24 rounded-2xs border border-neutral-400 ${className}`}
          />
          {name}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("Accent/600")).toHaveStyle({
      backgroundColor: "#771e42",
    });
  },
});

export const Typography = meta.story({
  render: () => (
    <ul className="flex flex-col gap-xs">
      {textStyles.map(({ name, className }) => (
        <li key={name} className={className}>
          {name} Dulces Pétalos
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    const h1 = getComputedStyle(canvas.getByText("H1 Dulces Pétalos"));
    await expect(h1.fontSize).toBe("48px");
    await expect(h1.fontFamily).toMatch(/nunito/i);

    const b1 = getComputedStyle(canvas.getByText("B1 Dulces Pétalos"));
    await expect(b1.fontFamily).toMatch(/dm.sans/i);
  },
});
