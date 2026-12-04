import {getAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {appointmentCalendar,validCalendarAppointmentId} from '@/lib/appointment-calendar';
export const dynamic='force-dynamic';export const runtime='nodejs';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
export async function GET(req:Request){
 if(!await getAdmin())return Response.json({error:'Unauthorized'},{status:401,headers});
 const id=new URL(req.url).searchParams.get('id');
 if(!validCalendarAppointmentId(id))return Response.json({error:'Invalid appointment reference'},{status:400,headers});
 try{const doc=await adminDb().collection('appointments').doc(id).get(),ics=appointmentCalendar(id,doc.data());
 if(!ics)return Response.json({error:'Confirmed appointment not available'},{status:404,headers});
 return new Response(ics,{headers:{...headers,'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="website-consultation.ics"'}});
 }catch{return Response.json({error:'Calendar export unavailable'},{status:503,headers});}
}
