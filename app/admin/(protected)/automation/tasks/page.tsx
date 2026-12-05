import Link from 'next/link';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {isWorkflow,workflowLinks,workflowLabels} from '@/lib/automation-policy';
import {PageHeader,Card,Notice,Badge,btnLight} from '@/components/admin/ui';
import {resolveTask} from './actions';
export default async function TasksPage({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
 await requireAdmin();const p=await searchParams,col=adminDb().collection('automationTasks');
 const [open,recent]=await Promise.all([col.where('state','==','open').count().get(),col.where('state','==','open').limit(100).get()]);
 const tasks=recent.docs.filter(doc=>doc.get('state')==='open');
 return <><PageHeader title="Automation review tasks" actions={<Link href="/admin/automation/builder" className={btnLight}>Workflow builder</Link>}/><p className="mb-4 text-sm text-[#616161]">Private tasks are created once per matching manual or scheduled workflow run when explicitly enabled. Resolving a task does not alter customer records or send messages.</p>{p.saved&&<Notice kind="success">Task resolved.</Notice>}{p.error&&<Notice kind="error">Task could not be resolved.</Notice>}<Card className="p-5"><h2 className="font-semibold">Open tasks: {open.data().count}</h2><p className="mb-3 text-xs text-[#616161]">Showing up to 100 open tasks. Resolve visible tasks to reach additional ones.</p>{!tasks.length&&<p className="text-sm">No open tasks.</p>}<ul className="divide-y">{tasks.map(doc=>{const d=doc.data(),sources=Array.isArray(d.sources)?(d.sources as unknown[]).filter(isWorkflow):[];return <li key={doc.id} className="py-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium break-words">{String(d.workflowName??'Workflow')}</p><Badge tone="warning">Open</Badge></div><p className="text-xs text-[#616161]">{String(d.day??'')}</p><div className="my-2 flex flex-wrap gap-2">{sources.map(source=><Link key={source} href={workflowLinks[source]} className={btnLight}>{workflowLabels[source]}</Link>)}</div><form action={resolveTask}><input type="hidden" name="id" value={doc.id}/><button className={btnLight}>Mark resolved</button></form></li>;})}</ul></Card></>;
}
