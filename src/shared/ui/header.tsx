import Image, { type StaticImageData } from "next/image";
import logo from "./logo.svg";

export function Header() {
  return (
    <header className="flex justify-center bg-neutral-100 px-3xs py-2xs">
      <Image
        // Next.js types an SVG import as any.
        src={logo as StaticImageData}
        alt="Dulces Pétalos"
        width={50}
        height={50}
        loading="eager"
      />
    </header>
  );
}
