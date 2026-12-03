import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { getRedirectRules } from '@/lib/url-redirect-store';
import { REDIRECT_LIMIT, type UrlRedirect } from '@/lib/url-redirect-policy';
import { Badge, Card, Notice, PageHeader, Stat, btnLight, input } from '@/components/admin/ui';
import { SaveForm, RecordSaveButtons } from '@/components/admin/SaveForm';
import { saveRedirect } from './actions';
export const dynamic = 'force-dynamic';
function RuleForm({rule}:{rule?:UrlRedirect}) {
  return <SaveForm id={rule?`redirect-${rule.from}`:'new-redirect'} action={saveRedirect}>
    <input type="hidden" name="revision" value={rule?.revision??0}/>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium"><span>Redirect from</span><input className={input} name="from" required maxLength={200} defaultValue={rule?.from} readOnly={!!rule} placeholder="/old-page"/></label>
      <label className="space-y-1 text-sm font-medium"><span>Redirect to</span><input className={input} name="to" required maxLength={200} defaultValue={rule?.to} placeholder="/consulting"/></label>
      <label className="space-y-1 text-sm font-medium"><span>Redirect type</span><select name="status" className={input} defaultValue={rule?.status??302}><option value="302">302 — Temporary</option><option value="301">301 — Permanent</option></select></label>
      <label className="flex items-center gap-2 self-end py-2 text-sm"><input name="enabled" type="checkbox" defaultChecked={rule?.enabled??false}/> Enable redirect</label>
    </div>
    <div className="flex flex-wrap items-center gap-3"><RecordSaveButtons another={false}/>{rule&&<span className="text-xs text-[#616161]">Source is fixed. Disable this rule before replacing it.</span>}</div>
  </SaveForm>;
}
export default async function RedirectsPage({searchParams}:{searchParams:Promise<{saved?:string}>}) {
  await requireAdmin();
  const query=await searchParams;
  let rules:UrlRedirect[];
  try { rules=await getRedirectRules(); } catch { return <><PageHeader title="URL redirects"/><Notice kind="error">Could not load redirect settings. Check Firebase before making changes.</Notice></>; }
  rules.sort((a,b)=>a.from.localeCompare(b.from));
  return <><PageHeader title="URL redirects" crumb={{label:'Search engine listings',href:'/admin/seo'}} actions={<Link className={btnLight} href="/admin/seo/optimization">Search & AI optimization</Link>}/>
    <p className="mb-4 text-sm text-[#616161]">Move legacy links to current public pages. Test with a temporary redirect before switching to permanent. Changes may take up to 30 seconds per warm server instance.</p>
    {query.saved==='1'&&<Notice kind="success">Redirect settings saved. Test the source URL before promoting it to permanent.</Notice>}
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><Stat label="Saved rules" value={`${rules.length} / ${REDIRECT_LIMIT}`}/><Stat label="Enabled" value={rules.filter(r=>r.enabled).length}/><Stat label="Permanent (enabled)" value={rules.filter(r=>r.enabled&&r.status===301).length}/></div>
    <Card className="mb-5 p-5"><h2 className="mb-2 font-semibold">Create redirect</h2><p className="mb-4 text-sm text-[#616161]">Paths are case-sensitive, same-site only, without query strings or file extensions. Existing main pages, private routes, APIs and automatic service redirects cannot be overridden. A rule may replace an existing blog, training, activity or work detail URL: verify the old path and destination before enabling.</p><RuleForm/></Card>
    <Card className="p-5"><h2 className="mb-3 font-semibold">Saved redirects</h2>{!rules.length&&<p className="text-sm text-[#616161]">No redirect rules have been saved.</p>}{rules.map(rule=><details key={rule.from} className="border-t border-[#ebebeb] py-4"><summary className="cursor-pointer"><span className="inline-flex flex-wrap items-center gap-2 align-middle"><Badge tone={rule.enabled?'success':'neutral'}>{rule.enabled?'Enabled':'Disabled'}</Badge><Badge>{rule.status}</Badge><span className="break-all text-sm font-medium">{rule.from} → {rule.to}</span></span></summary><div className="mt-4"><RuleForm rule={rule}/><SaveForm id={`delete-${rule.from}`} action={saveRedirect}><input type="hidden" name="from" value={rule.from}/><input type="hidden" name="revision" value={rule.revision}/><input type="hidden" name="operation" value="delete"/><label className="mt-4 flex items-center gap-2 text-xs"><input type="checkbox" required/> Confirm removal of this rule</label><button type="submit" className={`${btnLight} text-[#b42318]`}>Delete redirect</button></SaveForm></div></details>)}</Card>
  </>;
}
