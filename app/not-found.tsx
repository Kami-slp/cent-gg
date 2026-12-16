import Link from "next/link";
import { Header } from "@/components/header";
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="site-container section-pad">
        <h1>Page unavailable</h1>
        <p className="my-4">
          Check the address. Saved exams can be opened from the browser where
          you started them.
        </p>
        <Link className="text-link" href="/dashboard">
          Go to dashboard
        </Link>
      </main>
    </>
  );
}
