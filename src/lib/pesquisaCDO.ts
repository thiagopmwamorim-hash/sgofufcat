import type { LinhaCDO } from './dadosCDO';
export type GrupoCDO = { id: string; linhas: LinhaCDO[]; processos: string[]; documentos: string[]; total: number };
export function agruparCDO(rows: LinhaCDO[]): GrupoCDO[] {
  const mapa = new Map<string, LinhaCDO[]>();
  for (const row of rows) { const lista = mapa.get(row.id); if (lista) lista.push(row); else mapa.set(row.id, [row]); }
  return Array.from(mapa, ([id, linhas]) => ({ id, linhas, processos: [...new Set(linhas.map(l => l.processo))], documentos: [...new Set(linhas.map(l => l.doc))], total: linhas.reduce((s,l) => s+l.cent,0) }))
    .sort((a,b) => b.id.localeCompare(a.id,'pt-BR',{numeric:true,sensitivity:'base'}));
}
const normal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export type TipoBuscaCDO = 'todos'|'processo'|'valor'|'cdo';
export function filtrarCDO(grupos: GrupoCDO[], busca: string, tipo: TipoBuscaCDO): GrupoCDO[] {
  const q=normal(busca), texto=busca.trim();
  if (!texto) return grupos;
  if (!q) return [];
  const valor = (cent: number) => {
    if (!Number.isSafeInteger(cent)) return false;
    const reais = cent/100;
    const br = reais.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
    const limpo=texto.replace(/R\$|\s/gi,'');
    if (/^-?\d+(?:\.\d{3})*,\d{1,2}$/.test(limpo)) return Math.round(Number(limpo.replace(/\./g,'').replace(',','.'))*100)===cent;
    if (/^-?\d+\.\d{1,2}$/.test(limpo)) return Math.round(Number(limpo)*100)===cent;
    if (!/^-?\d+(?:\.\d{3})*$/.test(limpo)) return false;
    const dig=limpo.replace(/\./g,'');
    return String(Math.trunc(reais)).includes(dig) || br.replace(/\./g,'').includes(dig);
  };
  return grupos.filter(g => ((tipo==='todos'||tipo==='cdo') && normal(g.id).includes(q)) || ((tipo==='todos'||tipo==='processo') && g.processos.some(p=>normal(p).includes(q))) || ((tipo==='todos'||tipo==='valor') && (valor(g.total)||g.linhas.some(l=>valor(l.cent)))));
}
export function compativelCDO(grupos: GrupoCDO[]): boolean {
  const linhas=grupos.flatMap(g=>g.linhas);
  return !linhas.length || (Boolean(linhas[0].processo && linhas[0].doc) && linhas.every(l=>l.processo===linhas[0].processo && l.doc===linhas[0].doc));
}
