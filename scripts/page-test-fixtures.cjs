// Shared explicit fixtures for page-level rendering tests. These are not provider integration tests.
const fs=require('node:fs'),ts=require('typescript'),path=require('node:path');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(path.join(__dirname,'../lib/site-copy.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
const copy=m.exports.COPY_DEFAULTS;
module.exports={
 '@/lib/social-icon-store':{readSocialIcons:async()=>({})},
 '@/components/edit/SiteText':{SiteText:({name})=>copy[name]??'',useSiteCopy:()=>copy},
 '@/components/seo/PublicGeoSection':{PublicGeoSection:()=>null},
 '@/lib/public-entity':{getPublicEntity:async()=>({alternateName:"",profiles:[],areas:[]})},
 '@/lib/page-seo':{buildPageMetadata:async (key,opts={})=>({path:'/'+key,alternates:{canonical:opts.path||'/'+key},...opts}),pageNoindex:async()=>false},
 '@/components/ui/CountUp':{CountUp:({value})=>value},
 '@/components/sections/TestimonialVideo':{__esModule:true,default:()=>null},
 '@/components/training/EnrollmentForm':{EnrollmentForm:()=>null},
 '@/components/appointments/AppointmentForm':{AppointmentForm:()=>null},
 '@/lib/appointments':{getPublicAppointmentSchedule:async()=>({enabled:false})},
 '@/lib/integrations':{getIntegrationOptions:async()=>({enabled:{}})},
};
