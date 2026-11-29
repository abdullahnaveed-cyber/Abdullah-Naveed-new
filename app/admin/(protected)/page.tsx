import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { Badge, Card, CardHeader, PageHeader, Stat, btnDark, btnLight, type Tone } from "@/components/admin/ui";

const tone: Record<string, Tone> = { new: "highlight", contacted: "info", closed: "neutral" };

export default async function Dashboard() {
  await requireAdmin();
  const db = adminDb();
  const leads = db.collection("leads");
  const [total, fresh, published, drafts, courses, work, recent] = await Promise.all([
    leads.count().get(),
    leads.where("status", "==", "new").count().get(),
    db.collection("posts").where("published", "==", true).count().get(),
    db.collection("posts").where("published", "==", false).count().get(),
    db.collection("courses").count().get(),
    db.collection("work").count().get(),
    leads.orderBy("createdAt", "desc").limit(6).get(),
  ]);

  const rows = recent.docs.map((doc) => {
    const d = doc.data();
    const when = d.createdAt?.toDate?.() as Date | undefined;
    return {
      id: doc.id,
      name: String(d.name ?? "") || "(no name)",
      email: String(d.email ?? ""),
      status: String(d.status ?? "new"),
      date: when ? when.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Karachi" }) : "",
    };
  });

  const automations = [
    { label: "Website chatbot", on: !!process.env.ANTHROPIC_API_KEY, hint: "Add ANTHROPIC_API_KEY in Vercel." },
    { label: "Daily blog drafts", on: !!process.env.ANTHROPIC_API_KEY && !!process.env.CRON_SECRET, hint: "Add ANTHROPIC_API_KEY and CRON_SECRET in Vercel." },
    { label: "Lead email alerts", on: !!process.env.RESEND_API_KEY && !!process.env.CONTACT_TO_EMAIL, hint: "Add RESEND_API_KEY and CONTACT_TO_EMAIL in Vercel." },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        actions={<>
          <a href="/" target="_blank" rel="noopener noreferrer" className={btnLight}>View site</a>
          <Link href="/admin/content/posts/new" className={btnDark}>New blog post</Link>
        </>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="New leads" value={fresh.data().count} />
        <Stat label="All leads" value={total.data().count} />
        <Stat label="Published posts" value={published.data().count} />
        <Stat label="Draft posts" value={drafts.data().count} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader title="Recent leads" action={<Link href="/admin/leads" className="text-sm text-[#005bd3] hover:underline">View all</Link>} />
          {rows.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#616161]">No leads yet. Messages from the contact form will appear here.</p>
          ) : (
            <ul className="divide-y divide-[#ebebeb]">
              {rows.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads?id=${l.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#f6f6f7]">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{l.name}</p>
                      <p className="truncate text-xs text-[#616161]">{l.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <Badge tone={tone[l.status]}>{l.status}</Badge>
                      <span className="hidden text-xs text-[#616161] sm:inline">{l.date}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Automatic features" />
            <ul className="divide-y divide-[#ebebeb]">
              {automations.map((a) => (
                <li key={a.label} className="px-5 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{a.label}</span>
                    <Badge tone={a.on ? "success" : "neutral"}>{a.on ? "On" : "Off"}</Badge>
                  </div>
                  {!a.on && <p className="mt-1 text-xs text-[#616161]">{a.hint}</p>}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Manage" />
            <ul className="divide-y divide-[#ebebeb] text-sm">
              <li><Link href="/admin/content/courses" className="flex justify-between px-5 py-3 hover:bg-[#f6f6f7]"><span>Courses</span><span className="text-[#616161]">{courses.data().count}</span></Link></li>
              <li><Link href="/admin/content/work" className="flex justify-between px-5 py-3 hover:bg-[#f6f6f7]"><span>Selected work</span><span className="text-[#616161]">{work.data().count}</span></Link></li>
              <li><Link href="/admin/home" className="flex justify-between px-5 py-3 hover:bg-[#f6f6f7]"><span>Home page layout</span><span className="text-[#616161]">→</span></Link></li>
              <li><Link href="/admin/settings" className="flex justify-between px-5 py-3 hover:bg-[#f6f6f7]"><span>Site settings</span><span className="text-[#616161]">→</span></Link></li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
