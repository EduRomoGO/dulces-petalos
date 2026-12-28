import { ButtonLink } from "./button-link";

type NotFoundMessageProps = { title: string; description: string };

/** Takes the place of the content of a page, so its title is the main heading. */
export function NotFoundMessage({ title, description }: NotFoundMessageProps) {
  return (
    <div className="flex flex-col items-center gap-xs text-center">
      <h1 className="font-heading text-h4">{title}</h1>
      <p className="text-neutral-800">{description}</p>
      <ButtonLink href="/">Ver el catálogo</ButtonLink>
    </div>
  );
}
