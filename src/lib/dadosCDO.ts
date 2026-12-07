import * as XLSX from 'xlsx';
export type LinhaCDO={id:string;processo:string;doc:string;campos:string[];cent:number};
const s=(v:unknown)=>String(v??'').trim();
export async function importarCDO(file:File):Promise<LinhaCDO[]>{
 const w=XLSX.read(await file.arrayBuffer());const sheet=w.Sheets['DISPONIBILIDADES'];
 if(!sheet)throw Error('Aba DISPONIBILIDADES não encontrada.');
 const rows=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,defval:'',raw:true});
 const h=rows[0].map(s);const col=(name:string)=>{const i=h.indexOf(name);if(i<0)throw Error('Coluna ausente: '+name);return i;};
 const ids=col('ID CDO'),proc=col('Processo'),doc=col('Doc.'),val=col('Valor Disponibilidade');
 const cols=['ID CDO','Objeto','Programa de Trabalho','Ptres-D','Fonte','Titulo NDD','PI-D'].map(col);
 return rows.slice(1).filter(r=>/CDO-\d+/i.test(s(r[ids]))).map(r=>({id:s(r[ids]),processo:s(r[proc]),doc:s(r[doc]),campos:cols.map(i=>s(r[i])),cent:typeof r[val]==='number'?Math.round(Number(r[val])*100):NaN}));
}
export const moedaCDO=(cent:number)=>(cent/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
