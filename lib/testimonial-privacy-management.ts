import {FieldValue} from 'firebase-admin/firestore';
import {adminDb} from './firebase-admin';
const ID=/^[A-Za-z0-9_-]{1,80}$/;
export async function updateApprovedTestimonial(id:string,patch:Record<string,unknown>){
 if(!id.startsWith('submission-')||!ID.test(id.slice(11)))throw Error('Invalid testimonial');
 const db=adminDb(),privateRef=db.collection('testimonialSubmissions').doc(id.slice(11)),publicRef=db.collection('testimonials').doc(id);
 await db.runTransaction(async tx=>{const original=(await tx.get(privateRef)).data(),current=await tx.get(publicRef);
 if(!current.exists||original?.status!=='approved'||original.publishedId!==id||!Number.isInteger(original.rating)||original.rating<1||original.rating>5)throw Error('Publication no longer authorized');
 if(patch.image&&original.photoPrivate===true)throw Error('Photo publication not authorized');
 tx.update(publicRef,{...patch,rating:original.rating,updatedAt:FieldValue.serverTimestamp()});});
}
export async function applyTestimonialPrivacy(id:string,kind:'remove-photo'|'withdraw',actor:string){
 if(!ID.test(id)||!actor||!['remove-photo','withdraw'].includes(kind))throw Error('Invalid privacy request');
 const db=adminDb(),privateRef=db.collection('testimonialSubmissions').doc(id),publicRef=db.collection('testimonials').doc('submission-'+id);
 await db.runTransaction(async tx=>{const original=(await tx.get(privateRef)).data(),current=await tx.get(publicRef);if(!original||!['pending','approved','rejected','withdrawn'].includes(original.status))throw Error('Missing submission');
 if(kind==='withdraw'){if(current.exists)tx.delete(publicRef);tx.update(privateRef,{status:'withdrawn',photoPrivate:true,image:FieldValue.delete(),videoUrl:FieldValue.delete(),videoConsent:FieldValue.delete(),withdrawnAt:FieldValue.serverTimestamp(),withdrawnBy:actor});}
 else {if(current.exists)tx.update(publicRef,{image:FieldValue.delete(),updatedAt:FieldValue.serverTimestamp()});tx.update(privateRef,{image:FieldValue.delete(),photoPrivate:true,photoRemovedAt:FieldValue.serverTimestamp(),photoRemovedBy:actor});}
 });
}
