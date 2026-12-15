import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticated, noStore } from '@/lib/shaboo-auth';
import { schedule, unlocked } from '@/lib/shaboo-schedule';
import { videoUrl } from '@/lib/shaboo-r2';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  noStore(res);
  if (req.method !== 'GET') return res.status(405).end();
  if (!authenticated(req.cookies)) return res.status(401).end();
  const entry = schedule.find(item => item.key === req.query.key);
  if (!entry || !unlocked(entry)) return res.status(404).end();
  try { return res.redirect(302, await videoUrl(entry.file)); }
  catch { return res.status(503).end(); }
}
