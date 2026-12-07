import type { VercelRequest,VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
export default async function handler(req:VercelRequest,res:VercelResponse){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'Método inválido'});
 const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
 if(!token)return res.status(401).json({error:'Sessão necessária'});
 try{
 const db=createClient(process.env.VITE_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await db.auth.getUser(token);
 if(error||!user)return res.status(401).json({error:'Sessão inválida'});
 const {data:p}=await db.from('profiles').select('ativo').eq('id',user.id).single();
 if(!p?.ativo)return res.status(403).json({error:'Acesso indisponível'});
 const cnpj=req.query.cnpj;
 if(typeof cnpj!=='string'||!/^\d{14}$/.test(cnpj))return res.status(400).json({error:'CNPJ inválido'});
 const upstream=await fetch('https://certidoes-apf.apps.tcu.gov.br/api/rest/publico/certidoes/'+cnpj+'?seEmitirPDF=true',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
 if(!upstream.ok)return res.status(502).json({error:'TCU retornou HTTP '+upstream.status});
 const data=await upstream.json();
 if(typeof data.certidaoPDF!=='string'||!data.certidaoPDF.startsWith('JVBERi0'))return res.status(502).json({error:'TCU não retornou PDF válido'});
 return res.status(200).json({certidaoPDF:data.certidaoPDF});
 }catch{return res.status(502).json({error:'Falha na consulta ao TCU. Tente novamente.'});}
}
