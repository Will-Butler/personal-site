import type { NextApiRequest, NextApiResponse } from 'next';
import { noStore, passwordAccepted, setSession } from '@/lib/shaboo-auth';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).end();
  if (passwordAccepted(req.body?.password) && setSession(res)) return res.status(200).json({ ok: true });
  await new Promise(resolve => setTimeout(resolve, 500));
  return res.status(401).json({ error: 'That password didn’t work. Please try again.' });
}
