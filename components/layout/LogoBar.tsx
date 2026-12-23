import Link from "next/link";
import { Logo } from "./Logo";

// Para las páginas que quedan fuera del layout principal y no tienen <Header>
export function LogoBar() {
  return (
    <header className="border-b px-[var(--gutter)] py-3 md:py-4">
      <Link href="/" className="inline-block">
        <Logo />
      </Link>
    </header>
  );
}
