const u='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis'.split(' ').concat(['dezess'+'ete','dezoito','dezenove']);
const d='zero dez vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ');
const h='zero cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ');
function numero(n:number):string {
 if(n<20)return u[n];
 if(n<100)return d[Math.floor(n/10)]+(n%10?' e '+numero(n%10):'');
 if(n===100)return 'cem';
 if(n<1000)return h[Math.floor(n/100)]+(n%100?' e '+numero(n%100):'');
 const grupos:[number,string,string][]=[[1000000000000,'trilhão','trilhões'],[1000000000,'bilhão','bilhões'],[1000000,'milhão','milhões'],[1000,'mil','mil']];
 for(const [base,s,p] of grupos){if(n>=base){const q=Math.floor(n/base),r=n%base;return (base===1000&&q===1?'mil':numero(q)+' '+(q===1?s:p))+(r?(r<100||r%100===0?' e ':' ')+numero(r):'');}}
 throw Error('Valor inválido');
}
export function valorPorExtenso(cent:number):string {
 if(!Number.isSafeInteger(cent)||cent<0)throw Error('Valor monetário inválido');
 const reais=Math.floor(cent/100),c=cent%100;
 const a=reais?numero(reais)+(reais===1?' real':reais%1000000===0?' de reais':' reais'):'';
 const b=c?numero(c)+(c===1?' centavo':' centavos'):'';
 return [a,b].filter(Boolean).join(' e ')||'zero reais';
}