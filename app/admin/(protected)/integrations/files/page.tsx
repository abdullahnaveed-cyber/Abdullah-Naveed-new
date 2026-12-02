import { requireAdmin } from '@/lib/admin-auth';
import { verificationSummaries, calendarCredentialStatus, encryptionConfigured } from '@/lib/integration-files';
import { Badge, Card, CardHeader, PageHeader, Notice, btnDark, btnLight, input } from '@/components/admin/ui';
import { SaveForm } from '@/components/admin/SaveForm';
import { uploadVerification, removeVerification, uploadCalendarCredentials, removeCalendarCredentials } from './actions';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const dateLabel=(at:number)=>at?new Date(at).toLocaleString('en-GB',{timeZone:'Asia/Karachi'})+' PKT':'—';
export default async function IntegrationFilesPage({searchParams}:{searchParams:Promise<{saved?:string}>}) {
 await requireAdmin();const params=await searchParams;
 const state=await Promise.all([verificationSummaries(),calendarCredentialStatus()]).catch(()=>null);
 const ready=encryptionConfigured();
 return <><PageHeader title="Integration files" crumb={{label:'Integrations',href:'/admin/integrations'}}/>
 <p className="mb-5 text-sm text-[#616161]">Manage public ownership verification files and securely store Google Calendar OAuth credentials. These are separate storage systems.</p>
 {params.saved==='1'&&<Notice kind="success">Changes saved.</Notice>}
 {!state?<Notice kind="error">Could not read integration files. Check Firebase configuration and try again.</Notice>:<div className="space-y-5">
 <Card><CardHeader title="Public verification files" action={<Badge tone="info">Public URLs</Badge>}/><div className="p-5 space-y-4"><p className="text-sm text-[#616161]">Upload the original provider file. Keep its filename unchanged. One active file per provider; replacing a Google file with a new name removes the previous URL.</p>
 <div className="grid gap-4 lg:grid-cols-2">{state[0].map(v=><div key={v.provider} className="min-w-0 rounded-xl border border-[#e3e3e3] p-4 space-y-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-sm">{v.provider==='google'?'Google Search Console':'Bing Webmaster Tools'}</h3><Badge tone={v.filename?'success':'neutral'}>{v.filename?'File stored':'Not uploaded'}</Badge></div>
 <p className="text-xs text-[#616161]">{v.provider==='google'?'Original google…html verification file':'Original BingSiteAuth.xml'} · Max 16 KB</p>
 {v.filename&&<div className="rounded-lg bg-[#f6f6f7] p-3 space-y-2"><p className="break-all text-sm font-medium">{v.filename}</p><p className="text-xs text-[#616161]">Updated {dateLabel(v.updatedAt)}</p><a className={btnLight} href={'/'+v.filename} target="_blank" rel="noreferrer">Open public URL ↗</a><p className="text-xs text-[#616161]">Open the link to test accessibility, then verify in the provider dashboard.</p></div>}
 <SaveForm id={'verification-'+v.provider} action={uploadVerification}><input type="hidden" name="provider" value={v.provider}/><label className="block text-sm font-medium space-y-2">{v.filename?'Replace file':'Select file'}<input type="file" name="file" required accept={v.provider==='google'?'.html':'.xml'} className={input}/></label><button type="submit" className={btnDark}>Upload verification file</button></SaveForm>
 {v.filename&&<SaveForm id={'remove-'+v.provider} action={removeVerification}><input type="hidden" name="provider" value={v.provider}/><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="confirm" required/> Remove this public verification file (ownership may need reverification).</label><button type="submit" className={btnLight}>Remove file</button></SaveForm>}
 </div>)}</div></div></Card>
 <Card><CardHeader title="Google Calendar OAuth credentials" action={<Badge tone={state[1].state==='stored'?'success':state[1].state==='locked'?'warning':'neutral'}>{state[1].state==='stored'?'Encrypted credentials stored':state[1].state==='locked'?'Credentials locked':'Not uploaded'}</Badge>}/><div className="p-5 space-y-4"><p className="text-sm text-[#616161]">Private JSON upload for a Google Cloud OAuth client of type Web application. Uploading this file does not connect your Google account or authorize calendar access. No public link or secret preview is available.</p>
 {!ready&&<Notice kind="error">Set INTEGRATION_FILES_ENCRYPTION_KEY in server environment variables before uploading. See setup guide.</Notice>}
 {state[1].state!=='missing'&&<p className="text-xs text-[#616161]">Last uploaded: {dateLabel(state[1].updatedAt)}. Credentials are never returned to the browser.</p>}
 <SaveForm id="calendar-credentials" action={uploadCalendarCredentials}><label className="block text-sm font-medium space-y-2">{state[1].state==='missing'?'Upload OAuth client JSON':'Replace OAuth client JSON'}<input className={input} type="file" name="file" accept=".json,application/json" required disabled={!ready}/></label><p className="text-xs text-[#616161]">Max 64 KB · AES-256-GCM encrypted at rest · No Firebase service accounts or desktop clients.</p><button type="submit" className={btnDark} disabled={!ready}>Save private credentials</button></SaveForm>
 {state[1].state!=='missing'&&<SaveForm id="remove-calendar-credentials" action={removeCalendarCredentials}><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="confirm" required/> Remove stored credentials (does not revoke Google access).</label><button type="submit" className={btnLight}>Remove credentials</button></SaveForm>}
 <a className={btnLight} href="https://console.cloud.google.com/" target="_blank" rel="noreferrer">Google Cloud Console ↗</a>
 </div></Card></div>}
 </>;
}
