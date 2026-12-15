import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método inválido' });
  const cnpj = req.query.cnpj;
  if (typeof cnpj !== 'string' || !/^\d{14}$/.test(cnpj)) return res.status(400).json({ error: 'CNPJ inválido' });
  const fontes = [
    { url: 'https://brasilapi.com.br/api/cnpj/v1/' + cnpj, nome: 'BrasilAPI' },
    { url: 'https://publica.cnpj.ws/cnpj/' + cnpj, nome: 'CNPJ.ws' },
  ];
  // Only return company identification, never the complete upstream record.
  for (const fonte of fontes) {
    try {
      const resposta = await fetch(fonte.url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(3500) });
      if (!resposta.ok) continue;
      const dados = await resposta.json();
      const razao = typeof dados.razao_social === 'string' ? dados.razao_social.trim() : '';
      if (!razao) continue;
      const fantasia = dados.nome_fantasia ?? dados.estabelecimento?.nome_fantasia;
      res.setHeader('Cache-Control', 'public, s-maxage=3600');
      return res.status(200).json({ razao_social: razao, nome_fantasia: typeof fantasia === 'string' ? fantasia : '', fonte: fonte.nome });
    } catch { /* Try the next provider. */ }
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(503).json({ error: 'Consulta cadastral temporariamente indisponível' });
}
