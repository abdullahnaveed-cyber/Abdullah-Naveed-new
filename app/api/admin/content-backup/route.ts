import { getAdmin } from '@/lib/admin-auth';
import { recordBackupAudit } from '@/lib/admin-audit';
import { contentBackup } from '@/lib/content-backup';
import { recoverable, recoveryId } from '@/lib/content-recovery-policy';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
export async function GET(req:Request) {
  const admin=await getAdmin();
  if(!admin) return Response.json({error:'Unauthorized'},{status:401,headers});
  const url=new URL(req.url), key=url.searchParams.get('collection'), after=url.searchParams.get('after');
  if(!recoverable(key)||(after!==null&&!recoveryId(after))) return Response.json({error:'Invalid collection or cursor'},{status:400,headers});
  try {
    const backup=await contentBackup(key,after);
    if(backup.next!==null&&!recoveryId(backup.next)) throw Error('Unsupported cursor');
    await recordBackupAudit(admin.uid,key);
    return new Response(backup.body,{headers:{...headers,'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="${key}-backup-${after||'first'}.json"`}});
  } catch { return Response.json({error:'Backup unavailable. Use managed Firestore export for large or unsupported records.'},{status:503,headers}); }
}
