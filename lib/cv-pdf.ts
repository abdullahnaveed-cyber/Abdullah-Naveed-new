import PDFDocument from "pdfkit";
import { join } from "node:path";
import type { CvData, CvEntry, CvSection } from "@/lib/cv-config";
import { cvSections } from "@/lib/cv-config";

type Doc = InstanceType<typeof PDFDocument>;
type Font = "regular" | "bold" | "heavy";
type Line = { text: string; font: Font; size: number; h: number; color?: string; right?: {text:string; offset:number} };
type Section = { key: Exclude<CvSection, "statement">; entries: CvEntry[] };
const W = 595.28, H = 841.89, LEFT = 211.47, BOTTOM = H - 18;
const DARK = "#0c1015", GOLD = "#c5952f", GREY = "#ebebeb", INK = "#171b20";
const fontDir = join(process.cwd(), "node_modules", "@fontsource", "poppins", "files");

function setFont(doc: Doc, font: Font, size: number) { doc.font(font).fontSize(size); }
function wrap(doc: Doc, text: string, width: number, font: Font, size: number, color?: string): Line[] {
  setFont(doc,font,size);
  const h = doc.currentLineHeight(true) + 0.6;
  const out: Line[] = [];
  const add = (s: string) => out.push({text:s,font,size,h,color});
  for (const para of text.replace(/\r/g, "").split("\n")) {
    if (!para.trim()) continue;
    let line = "";
    for (const word of para.trim().split(/\s+/)) {
      if (doc.widthOfString(line ? `${line} ${word}` : word) <= width) { line = line ? `${line} ${word}` : word; continue; }
      if (line) { add(line); line = ""; }
      for (const c of Array.from(word)) {
        if (line && doc.widthOfString(line+c) > width) { add(line); line = ""; }
        line += c;
      }
    }
    if (line) add(line);
  }
  return out;
}
const height = (lines: Line[]) => lines.reduce((sum,l)=>sum+l.h,0);
function drawLines(doc: Doc, lines: Line[], x: number, y: number) {
  for (const l of lines) { setFont(doc,l.font,l.size); doc.fillColor(l.color || INK).text(l.text,x,y,{lineBreak:false}); if(l.right){setFont(doc,"bold",8);doc.fillColor("#43484c").text(l.right.text,x+l.right.offset,y+1,{lineBreak:false});} y += l.h; }
  return y;
}
function rect(doc: Doc,x:number,y:number,w:number,h:number,c:string) { if(h>0) doc.rect(x,y,w,h).fill(c); }
function rule(doc:Doc,x:number,y:number,w:number,c=DARK){doc.save().strokeColor(c).lineWidth(0.7).moveTo(x,y).lineTo(x+w,y).stroke().restore();}
function sectionBar(doc: Doc, title: string,x:number,y:number,w:number) {
  rect(doc,x,y,w,28,DARK); rect(doc,x+w-42,y,31,28,GOLD);
  let size=10.4;
  setFont(doc,"heavy",size);
  while(size>7 && doc.widthOfString(title.toUpperCase())>w-76){size-=0.3;setFont(doc,"heavy",size);}
  drawLines(doc,wrap(doc,title.toUpperCase(),w-76,"heavy",size,"#ffffff"),x+15,y+7);
  // Graphic accent, drawn as vectors instead of emoji (which may not embed in PDF fonts).
  doc.save().strokeColor("#ffffff").lineWidth(0.75);
  for(let i=0;i<3;i++) doc.moveTo(x+w-55-i*5,y+10+i*4).lineTo(x+w-47,y+10+i*4).stroke();
  doc.strokeColor(DARK).lineWidth(1.5).rect(x+w-33,y+8,13,12).stroke().moveTo(x+w-30,y+12).lineTo(x+w-23,y+12).stroke().moveTo(x+w-30,y+16).lineTo(x+w-23,y+16).stroke().restore();
  return y+35;
}
function portrait(doc:Doc, data:string,x:number,y:number,w:number,h:number) {
  rect(doc,x,y,w,h,GOLD);
  if(!data) return;
  try { doc.save(); doc.rect(x,y,w,h).clip(); doc.image(Buffer.from(data.split(",")[1],"base64"),x,y,{cover:[w,h],align:"center",valign:"center"}); }
  catch { /* Invalid image: leave a clean gold block. */ }
  finally { doc.restore(); }
}
function header(doc:Doc,d:CvData) {
  const split=398, pic=d.photo?145:0;
  const name=wrap(doc,d.name.toUpperCase(),split-pic-24,"heavy",30,"#ffffff");
  const title=wrap(doc,d.title.toUpperCase(),split-30,"bold",9.4);
  const contacts=d.contact.flatMap(v=>wrap(doc,v, W-split-30,"regular",7.7));
  const nameH=Math.max(120,height(name)+28);
  const titleH=Math.max(25,height(title)+13);
  const headerH=Math.max(nameH+titleH+14, 44+height(contacts)+12);
  rect(doc,0,0,split,headerH,DARK);
  if(pic) portrait(doc,d.photo,0,0,pic,nameH);
  drawLines(doc,name,pic+12,Math.max(10,(nameH-height(name))/2));
  rect(doc,0,nameH,split,titleH,GREY);drawLines(doc,title,15,nameH+6);
  sectionBar(doc,"Contact",split,20,W-split);
  drawLines(doc,contacts,split+15,55);
  return headerH+18;
}
function entryLines(doc:Doc,e:CvEntry,section:Section["key"],width:number):Line[]{
  const isSmall=section!=="experience";
  const result:Line[]=[];
  const add=(s:string|undefined,f:Font,size:number,c?:string)=>{if(s)result.push(...wrap(doc,s,width,f,size,c));};
  if(isSmall && e.date) add(e.date,"regular",8,"#43484c");
  if(!isSmall && e.date){
    setFont(doc,"bold",8);const dateWidth=doc.widthOfString(e.date);
    if(dateWidth<width*0.38){const title=wrap(doc,e.title.toUpperCase(),width-dateWidth-12,"bold",10);if(title.length)title[0].right={text:e.date,offset:width-dateWidth};result.push(...title);}
    else {add(e.title.toUpperCase(),"bold",10);add(e.date,"bold",8,"#43484c");}
  }else add(section==="expertise"?`• ${e.title}`:e.title,section==="expertise"?"regular":"bold",isSmall?9.1:10);
  add(e.meta,"regular",8.3);
  for(const p of e.details??[]) add(section==="certifications"?`• ${p}`:p,"regular",8.15);
  return result;
}
// Columns have independent flow and share the same physical pages. Every line is measured
// before painting, so long entries can continue rather than overlap or get truncated.
function makeColumn(doc:Doc,sections:Section[],width:number){
  const queue=sections.filter(s=>s.entries.some(e=>e.title)).map(s=>({key:s.key,entries:s.entries.filter(e=>e.title).map(e=>entryLines(doc,e,s.key,width-30))}));
  let si=0, ei=0, li=0;
  return {done:()=>si>=queue.length, draw(x:number,y:number,firstPage:boolean,stopAfterCore=false){
    let bar=false;
    while(si<queue.length){
      const s=queue[si];
      if(stopAfterCore && firstPage && !["education","certifications"].includes(s.key) && queue.slice(0,si).some(p=>["education","certifications"].includes(p.key))) break;
      const lines=s.entries[ei];
      if(!bar){
        // Reserve room for a heading and at least one content line.
        if(y+35+(lines[li]?.h??12)>BOTTOM) break;
        const label=cvSections[s.key]+(ei||li?" (cont.)":"");
        y=sectionBar(doc,label,x,y,width);bar=true;
      }
      while(li<lines.length && y+lines[li].h<=BOTTOM){y=drawLines(doc,[lines[li]],x+15,y);li++;}
      if(li<lines.length) break;
      ei++;li=0;
      if(ei<s.entries.length){if(y+7<=BOTTOM){if(s.key!=="expertise")rule(doc,x+15,y+2,width-30,"#666666");y+=s.key==="expertise"?2:7;} }
      else {si++;ei=0;bar=false;y+=10;}
    }
  }};
}
export async function renderCvPdf(d:CvData):Promise<Buffer>{
  const doc=new PDFDocument({size:"A4",margin:0,autoFirstPage:false,info:{Title:`${d.name} – CV`,Author:d.name}});
  const chunks:Buffer[]=[];
  const done=new Promise<Buffer>((resolve,reject)=>{doc.on("data",c=>chunks.push(Buffer.from(c)));doc.on("end",()=>resolve(Buffer.concat(chunks)));doc.on("error",reject);});
  doc.registerFont("regular",join(fontDir,"poppins-latin-400-normal.woff"));
  doc.registerFont("bold",join(fontDir,"poppins-latin-700-normal.woff"));
  doc.registerFont("heavy",join(fontDir,"poppins-latin-800-normal.woff"));
  doc.addPage();
  let top=header(doc,d);
  if(d.statement){
    const lines=wrap(doc,d.statement,W-50,"regular",8.5);
    let i=0;
    while(i<lines.length){
      if(top+36+lines[i].h>BOTTOM){doc.addPage();top=15;}
      drawLines(doc,wrap(doc,i===0?"PROFESSIONAL STATEMENT":"PROFESSIONAL STATEMENT (CONT.)",W-50,"heavy",11),25,top);
      rule(doc,25,top+17,W-50);top+=24;
      while(i<lines.length && top+lines[i].h<=BOTTOM){top=drawLines(doc,[lines[i++]],25,top);}
      if(i<lines.length){doc.addPage();top=15;}
    }
    top+=16;
  }
  const left=makeColumn(doc,(["education","certifications","expertise","achievements","projects","activities"] as const).map(key=>({key,entries:d.sections[key]})),LEFT);
  const right=makeColumn(doc,(["experience","skills"] as const).map(key=>({key,entries:d.sections[key]})),W-LEFT);
  let first=true;
  while(!left.done()||!right.done()){
    if(top+50>BOTTOM){doc.addPage();top=0;first=false;}
    rect(doc,0,top,LEFT,H-top,GREY);
    left.draw(0,top,first,true);right.draw(LEFT,top,first);
    if(left.done()&&right.done())break;
    doc.addPage();top=0;first=false;
  }
  doc.end();return done;
}
