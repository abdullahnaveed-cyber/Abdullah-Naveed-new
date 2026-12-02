// An enrollment is a request, not a confirmed admission. Existing enquiries remain available.
export function enrollmentOpen(course: {admissionOpen?:boolean}|null|undefined, page: {visible?:boolean}|null|undefined) {
  return course?.admissionOpen === true && page?.visible !== false;
}
export function enrollmentEmailRequired(source:string,intent:string){return source!=='course'||intent==='enrollment';}
