import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">That desk page is not here.</h1>
      <p className="mt-3">
        <Link className="font-semibold underline decoration-brass underline-offset-4" href="/desk">
          Back to the desk
        </Link>
      </p>
    </div>
  );
}
