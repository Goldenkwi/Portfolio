import { redirect } from "next/navigation";
import { sessionActive } from "@/src/features/auth/oauth";
import { contentCounts } from "@/src/features/content/store";
import { contentLabels, kinds, statuses } from "@/src/features/content/types";

export default async function DashboardPage() {
  if (!await sessionActive("admin/github")) redirect("/admin/login");
  const counts = await contentCounts();
  return (
    <>
      <p className="eyebrow">CONTENT / OVERVIEW</p>
      <h1>Dashboard</h1>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th scope="col">Content</th>{statuses.map(status => <th key={status} className="capitalize" scope="col">{status}</th>)}</tr></thead>
          <tbody>{kinds.map(kind => (
            <tr key={kind}>
              <th scope="row">{contentLabels[kind][1]}</th>
              {statuses.map(status => <td key={status}>{counts.find(row => row.kind === kind && row.status === status)?.total ?? 0}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
