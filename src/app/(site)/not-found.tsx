import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">That public page is not on Fit Line.</h1>
      <p className="mt-3 text-muted">
        <Link className="font-semibold underline decoration-brass underline-offset-4" href="/">
          Return home
        </Link>
      </p>
    </div>
  );
}
