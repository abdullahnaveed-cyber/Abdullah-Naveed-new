// Public images are separate HTTP responses; admin data and drafts remain private.
export const courseRecordId = (id:unknown):id is string => typeof id==='string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
export const publicCourseVisible = (d:Record<string,unknown>) => d.hidden!==true && d.published!==false && d.visible!==false;
const dataPattern=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
export function courseImageSource(id:string,value:unknown):string|undefined {
  if(typeof value!=='string'||!value)return undefined;
  // Preserve older remote image URLs; only replace valid uploaded data URL forms.
  if(!value.startsWith('data:')){
    if(/[\s\\\u0000-\u001f\u007f]/.test(value))return undefined;
    if(value.startsWith('/')&&!value.startsWith('//'))return value;
    try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?value:undefined;}catch{return undefined;}
  }
  return courseRecordId(id)&&value.length<=700000&&dataPattern.test(value)?`/api/course-image/${encodeURIComponent(id)}`:undefined;
}
export function decodeCourseImage(value:unknown){
  if(typeof value!=='string'||value.length>700000)return null;
  const match=dataPattern.exec(value);if(!match)return null;
  const bytes=Buffer.from(match[2],'base64');
  if(bytes.toString('base64')!==match[2])return null;
  const kind=match[1];
  const valid=kind==='jpeg'?bytes.length>4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255:kind==='png'?bytes.length>24&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.length>16&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
  return valid?{bytes,mime:`image/${kind}`}:null;
}
