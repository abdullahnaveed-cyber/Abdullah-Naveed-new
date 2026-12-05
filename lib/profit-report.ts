// Reports are generated entirely in the browser. No user data leaves the calculator.
export type ReportRow = readonly [string,string];
export function reportCsv(rows:readonly ReportRow[]):string {
  const cell=(s:string)=>'"'+(/^[=+@\-\t\r\n]/.test(s)&&!/^[-+]?\d+(?:\.\d+)?$/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';
  return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
// Minimal standards-compatible PDF, ASCII text only (all report labels and currency codes are ASCII).
// Each page has a repeated title, page number and wrapped text, with byte-accurate xref offsets.
export function reportPdf(rows:readonly ReportRow[]):Uint8Array {
  const ascii=(s:string)=>s.replace(/[^\x20-\x7e]/g,'-');
  const escape=(s:string)=>ascii(s).replace(/[\\()]/g,'\\$&');
  const lines=rows.flatMap(([k,v])=>{const line=ascii(k+': '+v);return line.match(/.{1,86}/g)??[''];});
  const pages:Array<string[]>=[];for(let i=0;i<lines.length;i+=39)pages.push(lines.slice(i,i+39));if(!pages.length)pages.push([]);
  const objects:string[]=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'];
  const ids:number[]=[];
  pages.forEach((page,i)=>{const id=objects.length+1,stream=id+1;ids.push(id);const content=[`BT /F1 14 Tf 0.48 0.36 0.06 rg 42 795 Td (Profit Calculator - Business Report) Tj ET`,`BT /F1 9 Tf 0.15 0.15 0.15 rg 42 767 Td 17 TL`,...page.map((line,j)=>`${j?'T* ':''}(${escape(line)}) Tj`),'ET',`BT /F1 9 Tf 42 35 Td (Page ${i+1} of ${pages.length} - Planning estimate) Tj ET`].join('\n');objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${stream} 0 R >>`,`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);});
  objects[1]=`<< /Type /Pages /Count ${ids.length} /Kids [${ids.map(id=>`${id} 0 R`).join(' ')}] >>`;
  let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`;});const xref=pdf.length;pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
