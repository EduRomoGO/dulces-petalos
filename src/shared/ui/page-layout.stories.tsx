import preview from "../../../.storybook/preview";
import { PageLayout } from "./page-layout";

const meta = preview.meta({ component: PageLayout });

export const Default = meta.story({
  args: { children: <p className="bg-neutral-100">Contenido de la página</p> },
});
