'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {revalidatePath} from 'next/cache';
import {pagePath} from '@/lib/dynamic-page-policy';
import {saveDynamicPage,unpublishDynamicPage,restoreDynamicRevision,trashDynamicPage} from '@/lib/dynamic-page-store';
function refresh(slug:string){revalidatePath(pagePath(slug));revalidatePath('/sitemap.xml');revalidatePath('/admin/page-studio');revalidatePath('/admin/pages');revalidatePath('/pages/'+slug);revalidatePath('/','layout');}
export async function savePage(data:unknown,mode:'draft'|'publish',existing:string|null){await requireAdmin();if(mode!=='draft'&&mode!=='publish')return {error:'Invalid action'};try{const slug=await saveDynamicPage(data,mode,existing);refresh(slug);return {slug};}catch(e){console.error('Page Studio save failed',e);return {error:e instanceof Error?e.message:'Could not save page'};}}
export async function unpublishPage(slug:string){await requireAdmin();try{await unpublishDynamicPage(slug);refresh(slug);return {ok:true};}catch{return {error:'Could not unpublish page'};}}
export async function restorePage(slug:string,id:string){await requireAdmin();try{await restoreDynamicRevision(slug,id);refresh(slug);return {ok:true};}catch{return {error:'Could not restore revision'};}}

export async function trashPage(slug:string,restore:boolean){await requireAdmin();if(typeof restore!=='boolean')return {error:'Invalid action'};try{await trashDynamicPage(slug,restore);refresh(slug);return {ok:true};}catch(e){return {error:e instanceof Error?e.message:'Could not update Trash'};}}
