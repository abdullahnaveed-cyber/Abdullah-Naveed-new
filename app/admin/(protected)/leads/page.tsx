import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { Badge, Card, CardHeader, PageHeader, btnDanger, type Tone } from "@/components/admin/ui";
import { deleteLead, setLeadStatus } from "./actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

type Lead = { intent: string; id: string; name: string; email: string; phone: string; courseTitle: string; courseSlug: string; whatsappAlertStatus: string; emailAlertStatus: string; topic: string; source: string; message: string; status: string; createdAt: Date | null };
const statuses = ["new", "contacted", "closed"] as const;
const filters = ["all", ...statuses] as const;
const tone: Record<string, Tone> = { new: "highlight", contacted: "info", closed: "neutral" };
const fmt = (d: Date | null) => (d ? d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }) : "");

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ id?: string; status?: string; kind?: string }> }) {
  await requireAdmin();
  const { id, status = "all", kind = "all" } = await searchParams;
  const snap = await adminDb().collection("leads").orderBy("createdAt", "desc").limit(100).get();
  const leads: Lead[] = snap.docs.map((doc) => {
    const d = doc.data();
    return {
      id: doc.id, intent: d.intent === "enrollment" ? "enrollment" : "enquiry", name: d.name ?? "", email: d.email ?? "", phone: d.phone ?? "", courseTitle: d.courseTitle ?? "", courseSlug: d.courseSlug ?? "", whatsappAlertStatus: d.whatsappAlertStatus ?? "", emailAlertStatus:d.emailAlertStatus??"", topic: d.topic ?? "", source: d.source ?? "",
      message: d.message ?? "", status: d.status ?? "new", createdAt: d.createdAt?.toDate?.() ?? null,
    };
  });
  const group = kind === "enrollment" ? leads.filter(l=>l.intent==="enrollment") : leads;
  const shown = status === "all" ? group : group.filter((l) => l.status === status);
  const sel = shown.find((l) => l.id === id) ?? shown[0];
  const counts: Record<string, number> = { all: group.length, new: 0, contacted: 0, closed: 0 };
  for (const l of group) if (l.status in counts) counts[l.status] += 1;

  return (
    <>
      <PageHeader title="Leads" badges={<span className="text-sm text-[#616161]">{leads.length} total</span>} />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <div className="flex flex-wrap gap-2 border-b border-[#ebebeb] p-3"><Link href="/admin/leads" className={`rounded-lg px-3 py-2 text-sm ${kind!=="enrollment"?"bg-[#303030] text-white":"bg-[#f1f1f1]"}`}>All requests</Link><Link href="/admin/leads?kind=enrollment" className={`rounded-lg px-3 py-2 text-sm ${kind==="enrollment"?"bg-[#303030] text-white":"bg-[#f1f1f1]"}`}>Enrollment requests</Link></div>
          <div className="flex gap-1 border-b border-[#ebebeb] px-3 pt-3">
            {filters.map((f) => (
              <Link key={f} href={`/admin/leads?status=${f}${kind==="enrollment"?"&kind=enrollment":""}`} className={`rounded-t-lg px-3 py-2 text-sm capitalize ${status === f ? "border-b-2 border-[#1a1d21] font-semibold" : "text-[#616161] hover:text-[#1a1d21]"}`}>{f} <span className="ml-1 text-xs text-[#616161]">{counts[f]}</span></Link>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#616161]">No leads here yet. Messages from the contact form and email sign-ups appear here.</p>
          ) : (
            <ul className="divide-y divide-[#ebebeb]">
              {shown.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads?status=${status}&id=${l.id}${kind==="enrollment"?"&kind=enrollment":""}`} className={`flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#f6f6f7] ${sel?.id === l.id ? "bg-[#f1f2f4]" : ""}`}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{l.name || "(no name)"}</p>
                      <p className="truncate text-xs text-[#616161]">{[l.intent==="enrollment"?"Enrollment":null, l.courseTitle, l.phone || l.email].filter(Boolean).join(" · ")}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <Badge tone={tone[l.status]}>{l.status}</Badge>
                      <span className="hidden text-xs text-[#616161] md:inline">{fmt(l.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div>
          {sel ? (
            <Card className="sticky top-6">
              <CardHeader title={sel.name || "(no name)"} action={<Badge tone={tone[sel.status]}>{sel.status}</Badge>} />
              <div className="space-y-5 p-5 text-sm">
                <div className="space-y-1">
                  {sel.email && <p><a href={"mailto:" + sel.email} className="text-[#005bd3] hover:underline">{sel.email}</a></p>}
                  {sel.phone && <p><span className="font-medium">WhatsApp: </span>{sel.phone}</p>}
                  {sel.intent==="enrollment"&&<Badge tone="info">Enrollment request</Badge>}
                  {sel.courseTitle && <p><span className="font-medium">Course: </span>{sel.courseTitle}</p>}
                  <p><span className="font-medium">Email alert: </span>{sel.emailAlertStatus === "accepted" ? "Accepted by Resend" : sel.emailAlertStatus === "failed" ? "Failed" : sel.emailAlertStatus === "not_configured" ? "Not configured" : sel.emailAlertStatus === "disabled" ? "Disabled" : "Unknown"}</p>
                  {sel.source === "course" && <p><span className="font-medium">WhatsApp alert: </span>{sel.whatsappAlertStatus === "accepted" ? "Accepted by Meta" : sel.whatsappAlertStatus === "failed" ? "Failed — check server logs" : sel.whatsappAlertStatus === "not_configured" ? "Not configured" : sel.whatsappAlertStatus === "disabled" ? "Disabled" : "Pending or unknown"}</p>}
                  <p className="text-[#616161]">{[sel.source, sel.topic].filter(Boolean).join(" · ")}</p>
                  <p className="text-[#616161]">{fmt(sel.createdAt)}</p>
                </div>
                {sel.message && (
                  <div>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[#616161]">Message</p>
                    <p className="whitespace-pre-wrap rounded-lg bg-[#f6f6f7] p-3">{sel.message}</p>
                  </div>
                )}
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#616161]">Status</p>
                  <form action={setLeadStatus} className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={sel.id} />
                    {statuses.map((s) => (
                      <button key={s} name="status" value={s} disabled={sel.status === s} className="rounded-lg border border-[#c9cccf] px-3 py-1.5 text-sm capitalize hover:bg-[#f6f6f7] disabled:bg-[#1a1d21] disabled:text-white">{s}</button>
                    ))}
                  </form>
                </div>
                <details className="border-t border-[#ebebeb] pt-4">
                  <summary className="cursor-pointer text-[#616161]">Delete this lead</summary>
                  <form action={deleteLead} className="mt-3">
                    <input type="hidden" name="id" value={sel.id} />
                    <ConfirmButton message="Delete this lead permanently? This cannot be undone." className={btnDanger}>Delete permanently</ConfirmButton>
                  </form>
                </details>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center text-sm text-[#616161]">Select a lead to see the details.</Card>
          )}
        </div>
      </div>
    </>
  );
}
