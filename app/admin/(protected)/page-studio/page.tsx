import {redirect} from 'next/navigation';
import {requireAdmin} from '@/lib/admin-auth';
export default async function OldStudio({searchParams}:{searchParams:Promise<{edit?:string}>}){await requireAdmin();const {edit}=await searchParams;redirect('/admin/pages'+(typeof edit==='string'?'?edit='+encodeURIComponent(edit):''));}
