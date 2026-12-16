import { notFound, redirect } from "next/navigation";
import { getAttempt } from "@/lib/server/attempts";
import { currentOwner } from "@/lib/server/owner";
import { Fault } from "@/lib/server/store";
import { WorkspaceShell } from "@/components/workspace-shell";
import { Simulator } from "@/components/simulator";
export const metadata = { title: "Exam simulator", robots: { index: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const owner = await currentOwner();
  let a;
  try {
    a = getAttempt(owner, id);
  } catch (e) {
    if (e instanceof Fault && e.status === 404) notFound();
    throw e;
  }
  if (a.status === "complete") redirect("/results/" + id);
  return (
    <WorkspaceShell page="Exam simulator">
      <Simulator initial={a} />
    </WorkspaceShell>
  );
}
