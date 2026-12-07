export function mediaName(v:unknown):string|null{return typeof v==='string'&&v.trim().length>0&&v.trim().length<=100&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim():null;}
export function mediaAlt(v:unknown):string|null{return typeof v==='string'&&v.trim().length<=200&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim():null;}
export function mediaSearchPrefix(v:unknown):string{return typeof v==='string'&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim().slice(0,100):'';}
export function imageMime(data:string):'image/jpeg'|'image/png'|'image/webp'|null{
 const m=/^data:(image\/(?:jpeg|png|webp));base64,/.exec(data);return m?m[1] as 'image/jpeg'|'image/png'|'image/webp':null;
}
