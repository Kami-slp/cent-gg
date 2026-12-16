import { MockList } from "@/components/mock-list";
import { WorkspaceShell } from "@/components/workspace-shell";
import { catalogue } from "@/lib/server/store";
import { dashboard } from "@/lib/server/attempts";
import { currentOwner } from "@/lib/server/owner";
export const metadata = { title: "Mock exams" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  return (
    <WorkspaceShell page="Mock exams">
      <MockList
        exams={catalogue()}
        data={dashboard(await currentOwner())}
        initial={(await searchParams).exam}
      />
    </WorkspaceShell>
  );
}
