import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){
 const headers={'Cache-Control':'no-store'};
 if(!await getAdmin())return NextResponse.json({error:'Unauthorized'},{status:401,headers});
 try{await adminDb().collection('settings').doc('site').get();return NextResponse.json({firestore:'verified'},{headers});}
 catch{return NextResponse.json({firestore:'failed'},{status:503,headers});}
}
