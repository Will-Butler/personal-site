// Server-side only: never import this file from client-rendered components.
export const schedule = [
  { key: '00', file: '00-intro.mp4', title: 'Merry Christmas', unlockAt: '2026-12-25T00:00:00-05:00' },
  { key: '01', file: '01-favorite-memory.mp4', title: 'My favorite memory of us', unlockAt: '2027-01-11T00:00:00-05:00' },
  { key: '02', file: '02-moment-i-knew.mp4', title: 'The moment I knew', unlockAt: '2027-01-18T00:00:00-05:00' },
  { key: '03', file: '03-favorite-things.mp4', title: 'My favorite things about you', unlockAt: '2027-01-25T00:00:00-05:00' },
  { key: '04', file: '04-inspires-me.mp4', title: 'What inspires me about you', unlockAt: '2027-02-01T00:00:00-05:00' },
  { key: '05', file: '05-shaboo.mp4', title: 'Where "Shaboo" came from', unlockAt: '2027-02-08T00:00:00-05:00' },
  { key: '06', file: '06-valentines.mp4', title: "Happy Valentine's Day", unlockAt: '2027-02-14T00:00:00-05:00' },
  { key: '07', file: '07-halfway.mp4', title: 'Halfway there', unlockAt: '2027-02-15T00:00:00-05:00' },
  { key: '08', file: '08-nobody-notices.mp4', title: 'Things you think nobody notices', unlockAt: '2027-02-22T00:00:00-05:00' },
  { key: '09', file: '09-places.mp4', title: 'Places I want to go with you', unlockAt: '2027-03-01T00:00:00-05:00' },
  { key: '10', file: '10-forgotten-memory.mp4', title: "A memory you've probably forgotten", unlockAt: '2027-03-08T00:00:00-05:00' },
  { key: '11', file: '11-our-songs.mp4', title: 'Our songs', unlockAt: '2027-03-15T00:00:00-04:00' },
  { key: '12', file: '12-looking-forward.mp4', title: "What I'm looking forward to", unlockAt: '2027-03-22T00:00:00-04:00' },
  { key: '13', file: '13-your-song.mp4', title: 'Your song', unlockAt: '2027-03-29T00:00:00-04:00' },
] as const;

export function now(): number {
  if (process.env.VERCEL_ENV !== 'production' && process.env.SHABOO_NOW) {
    const override = Date.parse(process.env.SHABOO_NOW);
    if (Number.isFinite(override)) return override;
  }
  return Date.now();
}
export const unlocked = (entry: { unlockAt: string }, time = now()) => Date.parse(entry.unlockAt) <= time;
