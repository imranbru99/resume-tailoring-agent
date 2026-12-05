import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { btnOnNavy, linkClass } from "@/components/styles";
import { ThemeToggle } from "@/components/theme-toggle";
import { logoutAction } from "@/server/auth-actions";

const links = [
  { href: "/method", label: "Method" },
  { href: "/phrases", label: "Phrases" },
  { href: "/samples", label: "Sample" },
  { href: "/pricing", label: "Pricing" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="bg-navy text-on-navy">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="font-display text-2xl tracking-wide text-brass">
          Fit Line
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <NavLinks items={links} tone="navy" />
          <ThemeToggle tone="navy" />
          {signedIn ? (
            <Link className={btnOnNavy} href="/desk">
              Desk
            </Link>
          ) : (
            <Link className={btnOnNavy} href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ company, email }: { company: string; email: string }) {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-4 px-6 py-8 text-sm text-muted md:grid-cols-3">
        <div>
          <p className="font-display text-xl text-navy">{company}</p>
          <p className="mt-2">Stored bullets, a job post, and an overlap score. Matching lines move first. No invented employers.</p>
        </div>
        <div className="grid gap-1">
          <Link className={linkClass} href="/privacy">
            Privacy
          </Link>
          <Link className={linkClass} href="/terms">
            Terms
          </Link>
          <Link className={linkClass} href="/server-error">
            If a page fails
          </Link>
          <a className={linkClass} href={`mailto:${email}`}>
            {email}
          </a>
        </div>
        <p>
          Imran Ahmed
          <br />
          me@imrandev.bd
          <br />
          <a className={linkClass} href="https://github.com/imranbru99">
            github.com/imranbru99
          </a>
        </p>
      </div>
    </footer>
  );
}

export function SignOutForm() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="text-sm font-semibold text-brass underline decoration-brass underline-offset-4">
        Sign out
      </button>
    </form>
  );
}
