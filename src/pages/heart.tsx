import Head from 'next/head';
import { useState, type FormEvent } from 'react';
import type { GetServerSideProps } from 'next';
import { montserrat, playfairDisplay } from '@/styles/fonts';
import styles from '@/styles/Heart.module.css';

type Video = { key: string; title: string; unlockAt: string; available: boolean; storageError: boolean };
type Props = { loggedIn: boolean; videos: Video[]; remaining: number };

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res }) => {
  const [{ authenticated }, { schedule, unlocked, now }, { videoExists }] = await Promise.all([
    import('@/lib/shaboo-auth'), import('@/lib/shaboo-schedule'), import('@/lib/shaboo-r2'),
  ]);
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!authenticated(req.cookies)) return { props: { loggedIn: false, videos: [], remaining: 0 } };
  const time = now();
  const released = schedule.filter(entry => unlocked(entry, time));
  const videos = await Promise.all(released.map(async ({ key, title, unlockAt, file }) => {
    let available = false;
    let storageError = false;
    try { available = await videoExists(file); } catch { storageError = true; }
    return { key, title, unlockAt, available, storageError };
  }));
  return { props: { loggedIn: true, videos: videos.reverse(), remaining: schedule.length - released.length } };
};

function Player({ video }: { video: Video }) {
  const [failed, setFailed] = useState(!video.available);
  return failed ? <p className={styles.soon}>{video.storageError || video.available ? 'This video is temporarily unavailable. Please try again later.' : 'Coming soon ♡'}</p> :
    <video controls playsInline preload="metadata" src={`/api/heart/video/${video.key}`} onError={() => setFailed(true)} />;
}

export default function Heart({ loggedIn, videos, remaining }: Props) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/heart/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (response.ok) window.location.reload();
      else setError('That password didn’t work. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }
  return <>
    <Head><title>For Shaboo</title><meta name="robots" content="noindex, nofollow" /></Head>
    <main className={`${styles.page} ${montserrat.className}`}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>A little something for you</p>
        <h1 className={`${styles.heading} ${playfairDisplay.className}`}>For Shaboo</h1>
        {!loggedIn ? <>
          <p className={styles.message}>You found the way to my heart! Getting inside takes a password, though, and only the person who has my heart knows it. If that’s you, welcome.</p>
          <form onSubmit={login} className={styles.form}>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <button disabled={busy} type="submit">{busy ? 'Checking…' : 'Come on in'}</button>
          </form>
        </> : <>
          <p className={styles.message}>{remaining === 0 ? 'All here, just for you.' : `${remaining} more ${remaining === 1 ? 'is' : 'are'} on the way.`}</p>
          {videos.length === 0 && <p>Nothing has unlocked just yet. Come back soon.</p>}
          <div className={styles.gallery}>{videos.map(video => <article className={styles.card} key={video.key}>
            <time dateTime={video.unlockAt}>{new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(video.unlockAt))}</time>
            <h2 className={playfairDisplay.className}>{video.title}</h2>
            <Player video={video} />
          </article>)}</div>
          <form method="post" action="/api/heart/logout"><button className={styles.logout} type="submit">Log out</button></form>
        </>}
      </div>
    </main>
  </>;
}

Heart.heartPage = true;
