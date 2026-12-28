import preview from "../../../.storybook/preview";
import { ArrowUpRightIcon, CloseIcon, SearchIcon } from "./icons";

const icons = { ArrowUpRightIcon, SearchIcon, CloseIcon };

const meta = preview.meta({});

export const Gallery = meta.story({
  render: () => (
    <ul className="flex flex-wrap gap-m">
      {Object.entries(icons).map(([name, Icon]) => (
        <li key={name} className="flex flex-col items-center gap-2xs">
          <Icon />
          {name}
        </li>
      ))}
    </ul>
  ),
});
