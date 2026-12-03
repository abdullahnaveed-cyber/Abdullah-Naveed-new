import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { PageHeader, Card, btnLight } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export default async function ImportPage() {
  await requireAdmin();
  return <><PageHeader title="CV source data" crumb={{ label: "CV Manager", href: "/admin/cv" }}/><Card className="space-y-4 p-5"><h2 className="font-semibold">Manual records only</h2><p className="text-sm">The old bundled resume import has been retired. Add or edit your professional information in the existing content modules. Previously saved records have not been changed.</p><Link href="/admin/cv" className={btnLight}>Manage CV records</Link></Card></>;
}
