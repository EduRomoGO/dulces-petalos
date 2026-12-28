import { expect } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { ProductBreadcrumb } from "./product-breadcrumb";

const meta = preview.meta({
  component: ProductBreadcrumb,
  args: { name: "Orquídea", searchText: "" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: "Ruta de navegación" }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Inicio" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(canvas.getByText("Orquídea")).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

export const WithSearch = meta.story({
  args: { searchText: "orquídea" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Inicio" })).toHaveAttribute(
      "href",
      "/?q=orqu%C3%ADdea",
    );
  },
});

export const LongName = meta.story({
  args: {
    name: "Orquídeaavispadelospradosmediterráneosvariedadgrandiflora",
  },
  decorators: [
    (Story) => (
      <div className="max-w-72">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation");
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    const link = canvas.getByRole("link", { name: "Inicio" });
    await expect(link).toHaveFocus();
    await expect(link).toHaveStyle({ outlineStyle: "solid" });
  },
});
