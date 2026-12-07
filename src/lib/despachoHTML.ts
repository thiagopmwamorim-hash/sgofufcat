import { assinaturaCDO, chefiaCDO } from './assinaturasCDO';
import { moedaCDO, type LinhaCDO } from './dadosCDO';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const p=(s:string,align='justify')=>'<p style="font-family:DejaVu Serif,Times New Roman,serif;font-size:12pt;text-align:'+align+';margin:12pt 0;">'+s+'</p>';
const cell=(s:string,head=false)=>'<td style="border:0;padding:4px;text-align:center;font-family:DejaVu Sans,Arial,sans-serif;font-size:9pt;'+(head?'background-color:#ddd;font-weight:bold;':'')+'">'+esc(s)+'</td>';
export function gerarDespachoHTML(linhas:LinhaCDO[],nome:string,cargo:string,extenso:string){
 if(!linhas.length||linhas.some(l=>!Number.isSafeInteger(l.cent)))throw Error('Confira os valores do CDO.');
 const a=assinaturaCDO(nome),c=chefiaCDO,total=linhas.reduce((s,l)=>s+l.cent,0);
 if(!a.nome||!(a.cargo||cargo))throw Error('Informe o cargo funcional.');
 const assinatura=(n:string,c:string,u:string,s:string)=>p('<i>(assinado eletronicamente)</i><br><b>'+esc(n)+'</b><br>'+esc(c)+'<br>'+(u?esc(u)+'<br>':'')+esc(s),'center');
 const cab=['ID CDO','Objeto','Programa de Trabalho','PTRES','Fonte','Título NDD','PI-D','Valor Disponibilidade'];
 const tabela='<table style="border-collapse:collapse;width:100%;table-layout:auto;"><tbody><tr>'+cab.map(x=>cell(x,true)).join('')+'</tr>'+linhas.map(l=>'<tr>'+[...l.campos,moedaCDO(l.cent)].map(x=>cell(x)).join('')+'</tr>').join('')+'<tr><td colspan="7" style="border:0;background-color:#ddd;font-weight:bold;text-align:left;font-family:DejaVu Sans,Arial,sans-serif;font-size:9pt;">Total Geral</td>'+cell(moedaCDO(total),true)+'</tr></tbody></table>';
 return '<p style="font-family:DejaVu Serif,Times New Roman,serif;font-size:12pt;text-align:left;line-height:1.5;margin:0 0 12pt;">Despacho - SEI<br>Processo nº '+esc(linhas[0].processo)+'<br>Interessado: HU-UFCat</p>'+p('<b>CERTIFICADO DE DISPONIBILIDADE ORÇAMENTÁRIA (CDO)</b>','center')+p('Ao Setor de Administração,')+p('Atesta-se a disponibilidade orçamentária para fazer face à despesa especificada em conformidade com o <b>'+esc(linhas[0].doc)+'</b>, no valor de <b>R$ '+moedaCDO(total)+' ('+esc(extenso)+')</b>, haja vista o planejamento autorizado do HU-UFCat a qual correrá à conta das dotações constantes da Lei Orçamentária Anual (LOA) e suas respectivas suplementações, sob a classificação abaixo indicada:')+tabela+p('Atenciosamente,','left')+assinatura(a.nome,a.cargo||cargo,a.unidade,a.sigla)+p('De acordo,','left')+assinatura(c.nome,c.cargo,'',c.sigla);
}
export async function copiarDespachoHTML(html:string){
 const doc=new DOMParser().parseFromString(html,'text/html');
 await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([doc.body.textContent||''],{type:'text/plain'})})]);
}
export function baixarDespachoHTML(html:string,id:string){
 const url=URL.createObjectURL(new Blob(['<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>'+html+'</body></html>'],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=id+'-Despacho.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}