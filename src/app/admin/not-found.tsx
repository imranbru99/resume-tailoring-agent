import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">That register page is not here.</h1>
      <p className="mt-3">
        <Link className="font-semibold underline decoration-brass underline-offset-4" href="/admin">
          Back to the overview
        </Link>
      </p>
    </div>
  );
}
