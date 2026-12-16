import { notFound, redirect } from "next/navigation";
import { getResult } from "@/lib/server/attempts";
import { currentOwner } from "@/lib/server/owner";
import { Fault } from "@/lib/server/store";
import { WorkspaceShell } from "@/components/workspace-shell";
import { Results } from "@/components/results";
export const metadata = { title: "Exam review", robots: { index: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const owner = await currentOwner();
  let result;
  try {
    result = getResult(owner, id);
  } catch (e) {
    if (e instanceof Fault && e.status === 404) notFound();
    if (e instanceof Fault && e.status === 409) redirect("/exam/" + id);
    throw e;
  }
  return (
    <WorkspaceShell page="Exam review">
      <Results result={result} />
    </WorkspaceShell>
  );
}
