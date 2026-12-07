const nomes = ['RAMON GABRIEL RODRIGUES MARÇAL','POLLIANNA BARROS MARQUES','ANDRÉ BARBOSA DE AMORIM','THIAGO BATISTA AMORIM'];
const normalizar = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toUpperCase();
export function assinaturaCDO(nome:string) {
 const i=nomes.findIndex(n=>normalizar(n)===normalizar(nome));
 return {nome:i>=0?nomes[i]:nome.toUpperCase(),cargo:i===0?'Assistente Administrativo':i>0?'Analista Administrativo - Contabilidade':'',unidade:'Unidade de Execução Orçamentária e Financeira',sigla:'UEOF/SGOF/DAF/GAD/SUP/HU-UFCat'};
}
export const chefiaCDO={nome:'LAYRA GABRIELA BARBOSA CAVALCANTE',cargo:'Chefe do Setor de Gestão Orçamentária e Financeira',sigla:'SGOF/DAF/GAD/SUP/HU-UFCat'};
