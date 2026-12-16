import { Dashboard } from "@/components/dashboard";
import { WorkspaceShell } from "@/components/workspace-shell";
import { dashboard } from "@/lib/server/attempts";
import { currentOwner } from "@/lib/server/owner";
export const metadata = { title: "Study overview", robots: { index: false } };
export default async function Page() {
  return (
    <WorkspaceShell page="Overview">
      <Dashboard data={dashboard(await currentOwner())} />
    </WorkspaceShell>
  );
}
