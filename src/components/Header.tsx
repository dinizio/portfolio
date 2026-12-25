import Link from "next/link";

export function Header() {
  return (
    <header className="w-full flex items-center justify-between border-b border-border px-6 py-5">
      <Link
        href="/"
        className="text-xl font-semibold tracking-tight text-foreground hover:text-primary transition-colors duration-200"
      >
        Mateo Aleman
      </Link>
      <nav aria-label="Main navigation" className="flex items-center gap-1.5">
        <Link
          href="/about"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 px-2 py-1"
        >
          About
        </Link>
      </nav>
    </header>
  );
}
