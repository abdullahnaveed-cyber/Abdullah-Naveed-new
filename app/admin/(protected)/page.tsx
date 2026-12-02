import Link from "next/link";
import { GraduationCap, Wrench, Briefcase, FileText, Quote, CalendarDays, ArrowUpRight, Paintbrush } from "@/components/icons/FilledIcons";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { Badge, Card, CardHeader, PageHeader, Stat, btnDark, btnLight, type Tone } from "@/components/admin/ui";

const quickActions = [
  { label: "Add course", description: "Create a training course", href: "/admin/content/courses/new", icon: GraduationCap },
  { label: "Add service", description: "Update your offerings", href: "/admin/content/services/new", icon: Wrench },
  { label: "Add project", description: "Build your portfolio", href: "/admin/content/work/new", icon: Briefcase },
  { label: "Write article", description: "Create a blog post", href: "/admin/content/posts/new", icon: FileText },
  { label: "Add testimonial", description: "Share real feedback", href: "/admin/content/testimonials/new", icon: Quote },
  { label: "Add activity", description: "Document an event", href: "/admin/content/activities/new", icon: CalendarDays },
];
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
        title="Overview"
        actions={<>
          <a href="/" target="_blank" rel="noopener noreferrer" className={btnLight}>View site</a>
          <Link href="/admin/content/posts/new" className={btnDark}>New blog post</Link>
        </>}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#dedede] bg-white p-5 sm:p-6">
        <div className="min-w-0"><p className="mb-1 text-xs font-medium text-[#616161]">YOUR WORKSPACE</p><h2 className="text-xl font-semibold tracking-tight">Manage your website</h2><p className="mt-1 text-sm text-[#616161]">Keep your professional profile, content and enquiries up to date.</p></div>
        <Link href="/admin/editor" className={btnDark}><Paintbrush size={15}/> Edit website</Link>
      </div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#616161]">Content & enquiry overview · all time</p>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="New leads" value={fresh.data().count} />
        <Stat label="All leads" value={total.data().count} />
        <Stat label="Published posts" value={published.data().count} />
        <Stat label="Draft posts" value={drafts.data().count} />
      </div>

      <Card className="mt-5">
        <CardHeader title="Quick actions" />
        <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map(a => <Link key={a.href} href={a.href} className="group flex min-w-0 items-center gap-3 rounded-lg border border-[#e5e5e5] px-3 py-4 transition hover:bg-[#f4f4f4]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f1f1f1] text-[#454545]"><a.icon size={18}/></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{a.label}</span><span className="block text-xs text-[#616161]">{a.description}</span></span><ArrowUpRight size={13} className="shrink-0 text-[#616161]"/>
          </Link>)}
        </div>
      </Card>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader title="Recent leads" action={<Link href="/admin/leads" className="text-sm text-[#005bd3] hover:underline">View all</Link>} />
          {rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#616161]"><p className="font-medium text-[#303030]">You're all caught up</p><p className="mt-1">Messages from the contact form will appear here.</p></div>
          ) : (
            <ul className="divide-y divide-[#ebebeb]">
              {rows.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads?id=${l.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#f6f6f7]">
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
            <CardHeader title="Integration configuration" />
            <ul className="divide-y divide-[#ebebeb]">
              {automations.map((a) => (
                <li key={a.label} className="px-5 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{a.label}</span>
                    <Badge tone={a.on ? "success" : "neutral"}>{a.on ? "Configured" : "Not configured"}</Badge>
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
