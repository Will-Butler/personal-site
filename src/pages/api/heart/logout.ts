import type { NextApiRequest, NextApiResponse } from 'next';
import { clearSession, noStore } from '@/lib/shaboo-auth';
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).end();
  clearSession(res);
  return res.redirect(303, '/heart');
}
