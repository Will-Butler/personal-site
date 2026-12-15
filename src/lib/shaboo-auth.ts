import { createHash, createHmac, timingSafeEqual } from 'crypto';
import type { NextApiResponse } from 'next';
import { schedule, unlocked } from './shaboo-schedule';

const cookieName = 'shaboo_session';
const lifetime = 120 * 24 * 60 * 60;
const digest = (value: string) => createHash('sha256').update(value).digest();
const equal = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const signature = (value: string, secret: string) => createHmac('sha256', secret).update(value).digest('hex');

export function passwordAccepted(input: unknown): boolean {
  if (typeof input !== 'string' || input.length > 1024 || !process.env.SHABOO_PASSWORDS) return false;
  const passwords = process.env.SHABOO_PASSWORDS.split(',');
  const candidate = input.trim().toLowerCase();
  let accepted = false;
  schedule.forEach((entry, index) => {
    const password = passwords[index]?.trim().toLowerCase() || '';
    const matches = equal(candidate, password);
    if (password && matches && unlocked(entry)) accepted = true;
  });
  return accepted;
}
export function authenticated(cookies: Partial<{ [key: string]: string }>): boolean {
  const secret = process.env.SHABOO_SECRET;
  const parts = cookies[cookieName]?.split('.');
  if (!secret || !parts || parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  const expiry = Number(parts[0]);
  return Number.isSafeInteger(expiry) && expiry > Math.floor(Date.now() / 1000) && equal(parts[1], signature(parts[0], secret));
}
export function setSession(res: NextApiResponse): boolean {
  const secret = process.env.SHABOO_SECRET;
  if (!secret) return false;
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  res.setHeader('Set-Cookie', `${cookieName}=${expiry}.${signature(expiry, secret)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${lifetime}`);
  return true;
}
export function clearSession(res: NextApiResponse) {
  res.setHeader('Set-Cookie', `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
export function noStore(res: NextApiResponse) { res.setHeader('Cache-Control', 'private, no-store, max-age=0'); }
