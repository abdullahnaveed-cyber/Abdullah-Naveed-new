import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { Badge, Card, CardHeader, PageHeader, btnDanger, btnDark, btnLight, input, Notice, type Tone } from "@/components/admin/ui";
import { deleteLead, saveLeadCrm, logLeadActivity, resetLeadActivity } from "./actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

import { crmFields, leadStatuses, leadPriorities, leadLabels, validStatus, validPriority, validLeadSource, leadSources, validLeadId, followUpLabel, leadUrl } from "@/lib/lead-crm";
import {activityChannels,activityDirections,ACTIVITY_LIMIT,readLeadActivity,leadAttention} from "@/lib/lead-activity-policy";
import { readLeadPage } from "@/lib/lead-crm-store";
import type { DocumentSnapshot } from "firebase-admin/firestore";

const filters = ["all", ...leadStatuses] as const;
const tone: Record<string, Tone> = { new: "highlight", contacted: "info", qualified: "info", proposal_sent: "warning", converted: "success", closed: "neutral" };
const fmt = (d: Date | null) => d ? d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }) : "";
function lead(doc: DocumentSnapshot) {
  const d = doc.data() ?? {};
  const text = (key: string) => typeof d[key] === 'string' ? d[key] as string : '';
  return { id:doc.id, ...crmFields(d), activity:readLeadActivity(d.communicationHistory), attention:leadAttention(d), intent: d.intent === 'enrollment' ? 'enrollment' : 'enquiry', name:text('name'), email:text('email'), phone:text('phone'), courseTitle:text('courseTitle'), courseSlug:text('courseSlug'), whatsappAlertStatus:text('whatsappAlertStatus'), emailAlertStatus:text('emailAlertStatus'), topic:text('topic'), source:text('source'), message:text('message'), applicationRef:text('applicationRef'), photoPath:text('photoPath'), application:(d.application && typeof d.application==='object' ? d.application as Record<string,string> : null), createdAt:d.createdAt?.toDate?.() ?? null };
}
const messages: Record<string,string> = {'activity-saved':'Communication logged.', 'activity-cleared':'Communication log cleared.', 'activity-full':'Log is full. Review and clear it before adding more entries.',saved:'Lead saved.', deleted:'Lead deleted.', conflict:'Another edit was saved first. Review the latest record before editing again.', invalid:'Check the lead fields and try again.', missing:'This lead no longer exists.', error:'Could not complete the request. Please try again.'};
export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ id?: string; status?: string; kind?: string; priority?: string; source?: string; after?: string; before?: string; result?: string }> }) {
  await requireAdmin();
  const p = await searchParams;
  const status = validStatus(p.status) ? p.status : 'all', kind = p.kind === 'enrollment' ? 'enrollment' : 'all';
  const priority = validPriority(p.priority) ? p.priority : "all";
  const source=validLeadSource(p.source)?p.source:"all";
  const scope = {status,kind,priority,source};
  const page = await readLeadPage({...scope, after:p.after, before:p.before}).catch(() => null);
  const shown = page?.docs.map(lead) ?? [];
  const selectedDoc = validLeadId(p.id) && !shown.some(l=>l.id===p.id) ? await adminDb().collection('leads').doc(p.id).get().catch(() => null) : null;
  const sel = shown.find(l=>l.id===p.id) ?? (selectedDoc?.exists ? lead(selectedDoc) : shown[0]);
  const context = {...scope, after:validLeadId(p.after) ? p.after : undefined, before:validLeadId(p.before) ? p.before : undefined};
  const message = typeof p.result === 'string' && Object.prototype.hasOwnProperty.call(messages,p.result) ? messages[p.result] : '';
  return (
    <>
      <PageHeader title="Lead management" actions={<Link className={btnDark} href="/admin/leads/pipeline">Sales pipeline</Link>} badges={<span className="text-sm text-[#616161]">CRM workspace</span>} />
      {message && <Notice kind={['saved','deleted','activity-saved','activity-cleared'].includes(p.result??'')?'success':'error'}>{message}</Notice>}
      {!page && <Notice kind="error">Could not load this lead list. If a filtered view is unavailable, check the CRM Firestore indexes or return to all requests.</Notice>}
      {page?.staleCursor && <Notice kind="error">The previous page marker no longer exists. Showing the first available page.</Notice>}

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
        <Card>
          <div className="flex flex-wrap gap-2 border-b border-[#ebebeb] p-3"><Link href={leadUrl()} className={`rounded-lg px-3 py-2 text-sm ${kind!=="enrollment"?"bg-[#303030] text-white":"bg-[#f1f1f1]"}`}>All requests</Link><Link href={leadUrl({kind:"enrollment"})} className={`rounded-lg px-3 py-2 text-sm ${kind==="enrollment"?"bg-[#303030] text-white":"bg-[#f1f1f1]"}`}>Enrollment requests</Link></div>
          <div className="flex flex-wrap gap-1 border-b border-[#ebebeb] px-3 pt-3">
            {filters.map((f) => (
              <Link key={f} href={leadUrl({status:f,kind,priority,source})} className={`rounded-t-lg px-3 py-2 text-sm capitalize ${status === f ? "border-b-2 border-[#1a1d21] font-semibold" : "text-[#616161] hover:text-[#1a1d21]"}`}>{f === "all" ? "All stages" : leadLabels[f]}</Link>
            ))}
          </div>
          <form method="get" className="flex flex-wrap items-end gap-2 border-b p-3"><input type="hidden" name="kind" value={kind}/><input type="hidden" name="status" value={status}/><label className="text-xs">Priority<select name="priority" defaultValue={priority} className={input}><option value="all">All priorities</option>{leadPriorities.map(v=><option key={v} value={v}>{v}</option>)}</select></label><label className="text-xs">Source<select name="source" defaultValue={source} className={input}><option value="all">All sources</option>{leadSources.map(v=><option key={v} value={v}>{v}</option>)}</select></label><button className={btnLight}>Apply filter</button></form>
          {shown.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#616161]">No matching leads on this page. Choose another stage or return to the first page.</p>
          ) : (
            <ul className="divide-y divide-[#ebebeb]">
              {shown.map((l) => (
                <li key={l.id}>
                  <Link href={leadUrl({...context,id:l.id})} className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#f6f6f7] ${sel?.id === l.id ? "bg-[#f1f2f4]" : ""}`}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{l.name || "(no name)"}</p>
                      <p className="truncate text-xs text-[#616161]">{[l.intent==="enrollment"?"Enrollment":null, l.courseTitle, l.phone || l.email].filter(Boolean).join(" · ")}</p>
                    </div>
                    <div className="flex max-w-full flex-wrap items-center gap-2">
                      <Badge tone={tone[l.status]}>{leadLabels[l.status]}</Badge>{l.priority !== "normal" && <Badge tone={l.priority === "urgent" ? "critical" : "neutral"}>{l.priority} priority</Badge>}{followUpLabel(l.followUpDate,l.status) && <Badge tone={followUpLabel(l.followUpDate,l.status)==="Overdue"?"critical":"neutral"}>{followUpLabel(l.followUpDate,l.status)}</Badge>}
                      {l.attention.score>=60&&<Badge tone="warning">Attention {l.attention.score}/100</Badge>}<span className="hidden text-xs text-[#616161] md:inline">{fmt(l.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ebebeb] p-4 text-sm"><span className="text-[#616161]">{shown.length} records on this page</span><div className="flex flex-wrap gap-2">{page?.previous && <Link href={leadUrl({...scope,before:page.previous})} className={btnLight}>Previous</Link>}{page?.next && <Link href={leadUrl({...scope,after:page.next})} className={btnLight}>Next</Link>}<Link href={leadUrl(scope)} className={btnLight}>First page</Link></div></div>
        </Card>

        <div>
          {sel ? (
            <Card className="min-w-0">
              <CardHeader title={sel.name || "(no name)"} action={<Badge tone={tone[sel.status]}>{leadLabels[sel.status]}</Badge>} />
              <div className="space-y-5 p-5 text-sm">
                <div className="space-y-1">
                  {sel.email && <p><a href={"mailto:" + sel.email} className="break-all text-[#005bd3] hover:underline">{sel.email}</a></p>}
                  {sel.phone && <p><span className="font-medium">WhatsApp: </span>{sel.phone}</p>}
                  {sel.intent==="enrollment"&&<Badge tone="info">Enrollment request</Badge>}
                  {sel.courseTitle && <p><span className="font-medium">Course: </span>{sel.courseTitle}</p>}
                  {sel.applicationRef && <p><span className="font-medium">Application reference: </span>{sel.applicationRef}</p>}
                  {sel.application && <div className="rounded-lg bg-[#f6f6f7] p-3">
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[#616161]">Admission form</p>
                    {[["Father/guardian","fatherName"],["CNIC","cnic"],["City","city"],["Address","address"],["Qualification","qualification"],["Institute","institute"],["Level","level"],["Preferred mode","mode"],["Preferred timing","timing"]].map(([label,key]) => sel.application?.[key] ? <p key={key}><span className="font-medium">{label}: </span>{sel.application[key]}</p> : null)}
                    {sel.photoPath && <p className="mt-1 text-[#616161]">Photo uploaded (private storage: {sel.photoPath})</p>}
                  </div>}
                  <p><span className="font-medium">Email alert: </span>{sel.emailAlertStatus === "accepted" ? "Accepted by Resend" : sel.emailAlertStatus === "failed" ? "Failed" : sel.emailAlertStatus === "not_configured" ? "Not configured" : sel.emailAlertStatus === "disabled" ? "Disabled" : "Unknown"}</p>
                  {sel.source === "course" && <p><span className="font-medium">WhatsApp alert: </span>{sel.whatsappAlertStatus === "accepted" ? "Accepted by Meta" : sel.whatsappAlertStatus === "failed" ? "Failed — check server logs" : sel.whatsappAlertStatus === "not_configured" ? "Not configured" : sel.whatsappAlertStatus === "disabled" ? "Disabled" : "Pending or unknown"}</p>}
                  <p className="text-[#616161]">{[sel.source, sel.topic].filter(Boolean).join(" · ")}</p>
                  <p className="text-[#616161]">{fmt(sel.createdAt)}</p>
                </div>
                {sel.message && (
                  <div>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[#616161]">Message</p>
                    <p className="whitespace-pre-wrap break-words rounded-lg bg-[#f6f6f7] p-3">{sel.message}</p>
                  </div>
                )}
                <form action={saveLeadCrm} key={sel.id+':'+sel.crmRevision} className="space-y-4 border-t border-[#ebebeb] pt-4">
                  <input type="hidden" name="id" value={sel.id}/><input type="hidden" name="revision" value={sel.crmRevision}/>
                  <div><h3 className="font-semibold">Manage lead</h3><p className="mt-1 text-xs text-[#616161]">Internal CRM details are never published on the website.</p></div>
                  <label className="block font-medium">Pipeline stage<select name="status" defaultValue={sel.status} className={`${input} mt-1`}>{leadStatuses.map(s=><option key={s} value={s}>{leadLabels[s]}</option>)}</select></label>
                  <label className="block font-medium">Priority<select name="priority" defaultValue={sel.priority} className={`${input} mt-1 capitalize`}>{leadPriorities.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
                  <label className="block font-medium">Follow-up date (Pakistan time)<input type="date" name="followUpDate" defaultValue={sel.followUpDate} className={`${input} mt-1`}/></label>
                  {followUpLabel(sel.followUpDate,sel.status) && <Badge tone={followUpLabel(sel.followUpDate,sel.status)==="Overdue"?"critical":"info"}>{followUpLabel(sel.followUpDate,sel.status)}</Badge>}
                  <label className="block font-medium">Private internal notes<textarea name="internalNotes" rows={5} maxLength={4000} defaultValue={sel.internalNotes} className={`${input} mt-1`} placeholder="Add conversation notes and next steps…"/></label>
                  <button className={btnDark} type="submit">Save lead</button>
                </form>
                <section className="space-y-3 border-t border-[#ebebeb] pt-4">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Attention score</h3><Badge tone={sel.attention.score>=60?'warning':'neutral'}>{sel.attention.score}/100</Badge></div>
                  <p className="text-xs text-[#616161]">Operational urgency, not a conversion forecast. {sel.attention.reasons.join(' · ')||'No urgency factors'}</p>
                </section>
                <section className="space-y-3 border-t border-[#ebebeb] pt-4">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Communication history</h3><Badge>{sel.activity.length}/{ACTIVITY_LIMIT}</Badge></div>
                  <p className="text-xs text-[#616161]">Private manual log. This form does not send messages or sync provider conversations. Do not enter passwords or sensitive documents.</p>
                  {sel.activity.length<ACTIVITY_LIMIT&&<form action={logLeadActivity} key={'activity-'+sel.crmRevision} className="space-y-2">
                    <input type="hidden" name="id" value={sel.id}/><input type="hidden" name="revision" value={sel.crmRevision}/>
                    <div className="grid grid-cols-2 gap-2"><label>Channel<select name="channel" className={input}>{activityChannels.map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Direction<select name="direction" className={input}>{activityDirections.map(c=><option key={c} value={c}>{c}</option>)}</select></label></div>
                    <label className="block">Conversation summary<textarea required name="note" maxLength={1000} rows={3} className={input}/></label><button className={btnDark}>Log activity</button>
                  </form>}
                  {sel.activity.length>0?<><ul className="max-h-80 divide-y overflow-auto rounded-lg border">{sel.activity.map(a=><li key={a.id} className="space-y-1 p-3"><p className="text-xs font-medium capitalize">{a.channel} · {a.direction}</p><p className="text-xs text-[#616161]">{fmt(new Date(a.at))}</p><p className="whitespace-pre-wrap break-words text-sm">{a.note}</p></li>)}</ul><form action={resetLeadActivity}><input type="hidden" name="id" value={sel.id}/><input type="hidden" name="revision" value={sel.crmRevision}/><ConfirmButton className={btnDanger} message="Permanently clear this lead's communication log?">Clear communication history</ConfirmButton></form></>:<p className="text-xs text-[#616161]">No communication recorded yet.</p>}
                </section>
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
