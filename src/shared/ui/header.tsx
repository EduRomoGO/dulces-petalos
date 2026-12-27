import Image from "next/image";
import logo from "./logo.svg";

export function Header() {
  return (
    <header className="flex justify-center bg-neutral-100 px-3xs py-2xs">
      <Image
        src={logo}
        alt="Dulces Pétalos"
        width={50}
        height={50}
        loading="eager"
      />
    </header>
  );
}
