import Link from "next/link";
import { redirect } from "next/navigation";
import { Toaster } from "@/src/components/uilib/toast/toast";
import { sessionActive } from "@/src/features/auth/oauth";
import { contentLabels, kinds } from "@/src/features/content/types";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  if (!await sessionActive("admin/github")) redirect("/admin/login");
  return (
    <>
      <header className="admin-header">
        <Link className="brand" href="/admin"><span className="brand-mark" aria-hidden="true">M</span> ADMIN</Link>
        <nav aria-label="Dashboard">
          <Link href="/admin">Overview</Link>
          {kinds.map(kind => <Link key={kind} href={`/admin/${kind}`}>{contentLabels[kind][1]}</Link>)}
        </nav>
        <form action="/api/auth/admin/github/logout" method="post"><button className="cta" type="submit">LOGOUT</button></form>
      </header>
      {children}
      <Toaster />
    </>
  );
}
