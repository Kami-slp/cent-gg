import Link from "next/link";
export function Mark() {
  return (
    <svg
      width="35"
      height="35"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#B9F568" />
      <g fill="#152110">
        <path d="m9 13 10-5 12 6-10 5z" />
        <path d="m9 17 12 6 10-5v4l-10 5-12-6z" />
        <path d="m9 24 12 6 10-5v4l-10 5-12-6z" />
      </g>
    </svg>
  );
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      aria-label="CENT.GG home"
      className={"brand" + (compact ? " compact" : "")}
      href="/"
    >
      <Mark />
      <span>
        CENT<span className="brand-gg">.GG</span>
      </span>
    </Link>
  );
}
