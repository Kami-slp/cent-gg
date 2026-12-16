import { Landing } from "@/components/landing";
import { catalogue } from "@/lib/server/store";
export const dynamic = "force-dynamic";
export default function Home() {
  const full = catalogue().find((e) => e.id === "full-rehearsal");
  if (!full) throw new Error("Full rehearsal missing from the catalogue.");
  return <Landing full={full} />;
}
