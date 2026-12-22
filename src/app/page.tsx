'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { msUntilTomorrow } from '@/game/daily';
import { setSound, soundOn } from '@/game/sfx';

interface DailyInfo {
  day: number;
  streak: number;
  bestStreak: number;
  best: number;
  letters: number;
  totalLetters: number;
  unlocked: string[];
  share: string;
}
interface RunResult {
  mode: 'story' | 'daily';
  height: number;
  best: number;
  falls: number;
  attempt: number;
  line?: string;
  seconds?: number;
  biggestFall: number;
  daily: DailyInfo;
  won?: boolean;
}
interface Decision {
  label: string;
  source: 'ai' | 'fallback';
}
interface Toast {
  id: number;
  title: string;
  sub?: string;
  kind: 'region' | 'fall';
}

const Icon = {
  play: <path d="M7 4l13 8-13 8z" />,
  retry: <path d="M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3l5-4.5L12 1z" />,
  home: <path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z" />,
  book: <path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14" />,
  trophy: <path d="M7 3h10v2h4c0 4-2 6-5 6.5A5 5 0 0 1 13 15v3h4v3H7v-3h4v-3a5 5 0 0 1-3-3.5C5 11 3 9 3 5h4zm-2 4c.3 1.6 1 2.6 2 3V7zm14 0h-2v3c1-.4 1.7-1.4 2-3z" />,
  mountain: <path d="M2 20l7-12 4 6 3-4 6 10z" />,
  clock: <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5l4 2-1 2-5-3V7z" />,
  fall: <path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6 9l5-1 4 2 3-2 1 2-4 3v4l3 4-2 1-4-4-3 4-2-1 3-5-1-4z" />,
  pause: <path d="M6 4h4v16H6zm8 0h4v16h-4z" />,
  calendar: <path d="M6 2h2v2h8V2h2v2h3v18H3V4h3zm-1 7v11h14V9zm2 2h3v3H7z" />,
  letter: <path d="M2 5h20v14H2zm2 2v.5l8 5 8-5V7zm0 3v7h16v-7l-8 5z" />,
  share: <path d="M18 2a3 3 0 1 1-2.8 4.1L8.9 9.6a3 3 0 0 1 0 1.8l6.3 3.5A3 3 0 1 1 14 17l-6.3-3.5a3 3 0 1 1 0-4L14 6A3 3 0 0 1 18 2z" />,
  soundOn: <path d="M3 9h4l5-4v14l-5-4H3zm13-1a5 5 0 0 1 0 8l-1.4-1.4a3 3 0 0 0 0-5.2zm2.8-2.8a9 9 0 0 1 0 13.6l-1.4-1.4a7 7 0 0 0 0-10.8z" />,
  soundOff: <path d="M3 9h4l5-4v14l-5-4H3zm12.6.4L17 8l2 2 2-2 1.4 1.4-2 2 2 2L21 16l-2-2-2 2-1.4-1.4 2-2z" />,
};
const Svg = ({ d }: { d: keyof typeof Icon }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
    {Icon[d]}
  </svg>
);

const Butterflies = () => (
  <div className="flutter" aria-hidden="true">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <svg key={i} viewBox="0 0 24 20" className={`bfly b${i}`}>
        <path d="M12 10C9 2 1 0 2 6c.6 3 4 4 7 4-3 1-6 3-5 6 1 3 6 1 8-6zm0 0c3-8 11-10 10-4-.6 3-4 4-7 4 3 1 6 3 5 6-1 3-6 1-8-6z" />
      </svg>
    ))}
  </div>
);

const fmtTime = (s = 0) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const fmtCountdown = (ms: number) => `${Math.floor(ms / 3_600_000)}h ${String(Math.floor((ms % 3_600_000) / 60_000)).padStart(2, '0')}m`;

function useCountdown() {
  const [ms, setMs] = useState(() => msUntilTomorrow());
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilTomorrow()), 30_000);
    return () => clearInterval(t);
  }, []);
  return fmtCountdown(ms);
}

function ShareButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <button className="btn dark" onClick={share}>
      <Svg d="share" /> {state === 'copied' ? 'COPIED!' : state === 'failed' ? 'COPY FAILED' : 'SHARE RESULT'}
    </button>
  );
}

function DailyStrip({ d }: { d: DailyInfo }) {
  const countdown = useCountdown();
  return (
    <div className="panel daily-strip">
      <div>
        <b>Daily #{d.day}</b> · best today <b>{d.best}</b>
      </div>
      <div>
        🔥 {d.streak}-day streak · 🦋 {d.letters}/{d.totalLetters} letters
      </div>
      <small>New climb and a new letter in {countdown}</small>
    </div>
  );
}

export default function Home() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [screen, setScreen] = useState<'start' | 'play' | 'result'>('start');
  const [mode, setMode] = useState<'story' | 'daily'>('story');
  const [height, setHeight] = useState(0);
  const [best, setBest] = useState(0);
  const [daily, setDaily] = useState<DailyInfo | null>(null);
  const [portrait, setPortrait] = useState('');
  const [portraitPainted, setPortraitPainted] = useState(false);
  const [art, setArt] = useState<Record<string, string>>({});
  // painted screen art from public/assets, only when listed in its manifest
  const bg = (key: string) => (art[key] ? { backgroundImage: `url(/assets/${art[key]})` } : undefined);
  const [result, setResult] = useState<RunResult | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [line, setLine] = useState<{ text: string; letter: boolean } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState(true);
  const [panel, setPanel] = useState<'none' | 'howto' | 'letters'>('none');
  const [sound, setSoundState] = useState(true);
  const countdown = useCountdown();

  useEffect(() => setSoundState(soundOn()), []);

  useEffect(() => {
    let cancelled = false;
    let toastId = 0;
    const toast = (t: Omit<Toast, 'id'>) => {
      const id = ++toastId;
      setToasts((ts) => [...ts.slice(-2), { ...t, id }]);
      setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 2800);
    };
    import('@/game/createGame').then(({ createGame }) => {
      if (cancelled || !host.current) return;
      const g = createGame(host.current);
      game.current = g;
      if (process.env.NODE_ENV !== 'production') Object.assign(window, { __game: g }); // dev-only test handle
      const ev = g.events;
      ev.on('climb-ready', (d: { best: number; portrait: string; portraitPainted: boolean; art: Record<string, string>; daily: DailyInfo }) => {
        setBest(d.best);
        setArt(d.art);
        setPortrait(d.portrait);
        setPortraitPainted(d.portraitPainted);
        setDaily(d.daily);
      });
      ev.on('started', (d: { mode: 'story' | 'daily' }) => {
        setMode(d.mode);
        setScreen('play');
        setResult(null);
        setDecision(null);
        setHeight(0);
      });
      ev.on('height', setHeight);
      ev.on('region', (name: string) => toast({ kind: 'region', title: name }));
      ev.on('bigfall', (d: { lost: number; line: string }) => toast({ kind: 'fall', title: `−${d.lost}`, sub: d.line }));
      ev.on('death', (r: RunResult) => {
        setResult(r);
        setBest(r.best);
        setDaily(r.daily);
        setScreen('result');
      });
      ev.on('won', (r: RunResult) => {
        setResult({ ...r, won: true });
        setBest(r.best);
        setDaily(r.daily);
        setScreen('result');
      });
      ev.on('decision', setDecision);
      ev.on('encounter', (d: { line: string; letter: boolean }) => setLine({ text: d.line, letter: d.letter }));
      ev.on('encounterEnd', () => setLine(null));
    });
    return () => {
      cancelled = true;
      game.current?.destroy(true);
      game.current = null;
    };
  }, []);

  useEffect(() => {
    if (screen !== 'play') return;
    setHint(true);
    const t = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(t);
  }, [screen]);

  const togglePause = useCallback(() => {
    const sm = game.current?.scene;
    if (!sm) return;
    if (sm.isPaused('climb')) sm.resume('climb');
    else sm.pause('climb');
    setPaused((p) => !p);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!game.current) return;
      if (e.key.toLowerCase() === 'r' && screen === 'result') return void game.current.events.emit('retry');
      // Phaser can't hear keys while its scene is paused, so Esc lives here
      if (e.key === 'Escape' && screen === 'play') togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, togglePause]);

  const emit = (name: string, payload?: unknown) => (e?: React.MouseEvent<HTMLElement>) => {
    e?.currentTarget.blur(); // keep Space for jumping, not re-clicking the button
    game.current?.events.emit(name, payload);
  };
  const toMenu = (e: React.MouseEvent<HTMLElement>) => {
    emit('menu')(e);
    setScreen('start');
  };
  const toggleSound = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.blur();
    setSound(!sound);
    setSoundState(!sound);
  };
  const SoundBtn = () => (
    <button className="icon-btn" onClick={toggleSound} aria-label={sound ? 'Mute sound' : 'Turn sound on'} aria-pressed={sound}>
      <Svg d={sound ? 'soundOn' : 'soundOff'} />
    </button>
  );
  const isDaily = result?.mode === 'daily';

  return (
    <main className="stage">
      <div ref={host} className="game" />

      {screen === 'play' && (
        <>
          <div className="hud-left">
            <div className={`portrait${portraitPainted ? ' painted' : ''}`} style={portrait ? { backgroundImage: `url(${portrait})` } : undefined} />
            {mode === 'daily' && daily && <div className="mode-chip">DAILY #{daily.day}</div>}
          </div>
          <div className="hud-right">
            <div className="plaque parchment">
              <div>
                <Svg d="mountain" /> Height: <b>{height}</b>
              </div>
              <div>
                <Svg d="trophy" /> Best: <b>{Math.max(best, height)}</b>
              </div>
            </div>
            <SoundBtn />
            <button className="icon-btn" onClick={togglePause} aria-label="Pause">
              <Svg d="pause" />
            </button>
          </div>
          {hint && (
            <div className="keys">
              <div>
                <kbd>A</kbd>
                <kbd>D</kbd>
                <span>Move</span>
              </div>
              <div>
                <kbd className="wide">Space</kbd>
                <span>Jump</span>
              </div>
            </div>
          )}
        </>
      )}

      {toasts.length > 0 && screen === 'play' && (
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.kind}`}>
              <b>{t.title}</b>
              {t.sub && <span>{t.sub}</span>}
            </div>
          ))}
        </div>
      )}

      {screen === 'start' && (
        <div className="screen start">
          <div className="art" style={bg('start-bg')} />
          <Butterflies />
          <div className="title-block">
            <h1>
              <span className="the">BAAHUBALI</span>
              <span className="sub">THE IMPOSSIBLE CLIMB</span>
            </h1>
            <p className="tagline">
              <i />
              Reach her above the waterfall
              <i />
            </p>
          </div>
          <div className="top-right">
            <SoundBtn />
            <div className="best-badge">
              <Svg d="trophy" />
              <div>
                <small>Best Height</small>
                <b>{best}</b>
              </div>
            </div>
          </div>
          <nav className="menu">
            <button className="btn gold" onClick={emit('start', { mode: 'story' })} autoFocus>
              <Svg d="play" /> START CLIMB
            </button>
            <button className="btn dark daily-btn" onClick={emit('start', { mode: 'daily' })}>
              <Svg d="calendar" /> DAILY CLIMB{daily ? ` #${daily.day}` : ''}
              {daily && daily.streak > 0 && <span className="streak">🔥 {daily.streak}</span>}
            </button>
            {daily && <p className="menu-note">{daily.best > 0 ? `Today's best ${daily.best} · next climb in ${countdown}` : 'Same mountain for everyone today. One new letter from Avantika.'}</p>}
            <button className="btn dark" onClick={() => setPanel((p) => (p === 'letters' ? 'none' : 'letters'))} aria-expanded={panel === 'letters'}>
              <Svg d="letter" /> LETTERS {daily ? `${daily.letters}/${daily.totalLetters}` : ''}
            </button>
            <button className="btn dark" onClick={() => setPanel((p) => (p === 'howto' ? 'none' : 'howto'))} aria-expanded={panel === 'howto'}>
              <Svg d="book" /> HOW TO PLAY
            </button>
            {panel === 'howto' && (
              <div className="panel howto">
                <p>
                  <kbd>A</kbd>
                  <kbd>D</kbd> or arrows to move · <kbd className="wide">Space</kbd> to jump
                </p>
                <p>Branches snap. Rocks fall after the dust. Water and wind push you. Some ledges lie — paler stone sheds dust, shy stones tremble.</p>
                <p>Falls cost height, not just lives. Only the river ends a climb. Fall, and the mountain remembers — the next climb changes.</p>
                <p>Come back every day: a new Daily Climb, a longer streak, and another letter from Avantika.</p>
              </div>
            )}
            {panel === 'letters' && daily && (
              <div className="panel letters">
                {daily.unlocked.length ? daily.unlocked.map((l, i) => <p key={i}>“{l}”</p>) : <p>No letters yet. Reach Avantika's ledge in today's Daily Climb.</p>}
                <small>One letter a day · {daily.totalLetters - daily.letters} still sealed</small>
              </div>
            )}
          </nav>
          <p className="lore">
            A journey of love, courage…
            <br />
            and way too many falls.
          </p>
          <p className="powered">
            <span className="dot" /> Mountain Director powered by AI
          </p>
          <p className="fine">Unofficial, non-commercial fan-game prototype.</p>
        </div>
      )}

      {screen === 'result' && result && !result.won && (
        <div className="screen fell">
          <div className="art" style={bg('fall-bg')} />
          <Butterflies />
          <div className="result-col">
            <h2 className="brush-title red">You Fell!</h2>
            <p className="sub-line">{result.line}</p>
            <div className="panel stats two">
              <div>
                <span>
                  <Svg d="mountain" /> Height
                </span>
                <b>{result.height}</b>
              </div>
              <div>
                <span>
                  <Svg d="trophy" /> {isDaily ? 'Best today' : 'Best'}
                </span>
                <b className="gold">{isDaily ? result.daily.best : result.best}</b>
              </div>
            </div>
            {isDaily ? (
              <DailyStrip d={result.daily} />
            ) : (
              <p className="shift" aria-live="polite">
                {decision ? (
                  <>
                    The mountain has shifted: <b>{decision.label}</b>
                    {decision.source === 'ai' && <span className="dot" />}
                  </>
                ) : (
                  'The mountain is shifting…'
                )}
              </p>
            )}
            <button className="btn red" onClick={emit('retry')} autoFocus>
              <Svg d="retry" /> TRY AGAIN
            </button>
            {isDaily && result.daily.share && <ShareButton text={result.daily.share} />}
            <button className="btn dark" onClick={toMenu}>
              <Svg d="home" /> MAIN MENU
            </button>
            <p className="meta">
              Falls {result.falls}
              {result.biggestFall > 0 && ` · Biggest fall −${result.biggestFall}`} · press R
            </p>
          </div>
          <p className="lore">
            Don’t give up…
            <br />
            <small>She’s still waiting.</small>
          </p>
        </div>
      )}

      {screen === 'result' && result?.won && (
        <div className="screen won">
          <div className="art" style={bg('win-bg')} />
          <Butterflies />
          <div className="result-col">
            <h2 className="brush-title brown">You Made It!</h2>
            <p className="sub-line">She is still above the clouds…</p>
            <div className="panel stats rows">
              <div>
                <span>
                  <Svg d="mountain" /> Final Height
                </span>
                <b>{result.height}</b>
              </div>
              <div>
                <span>
                  <Svg d="clock" /> Time
                </span>
                <b>{fmtTime(result.seconds)}</b>
              </div>
              <div>
                <span>
                  <Svg d="fall" /> Falls
                </span>
                <b>{result.falls}</b>
              </div>
            </div>
            {isDaily && <DailyStrip d={result.daily} />}
            <button className="btn gold" onClick={emit('retry')} autoFocus>
              CLIMB AGAIN <Svg d="play" />
            </button>
            {isDaily && result.daily.share && <ShareButton text={result.daily.share} />}
            <button className="btn dark" onClick={toMenu}>
              <Svg d="home" /> MAIN MENU
            </button>
          </div>
        </div>
      )}

      {line && (
        <div className="dialogue" onClick={emit('skip')}>
          <div className="name">{line.letter ? 'Avantika · a new letter' : 'Avantika'}</div>
          <p>{line.text}</p>
          <span className="next" aria-label="Continue (Space)">
            ▸
          </span>
        </div>
      )}

      {paused && screen === 'play' && (
        <div className="screen paused">
          <h2 className="brush-title cream">Paused</h2>
          <button className="btn gold" onClick={togglePause} autoFocus>
            <Svg d="play" /> RESUME
          </button>
          <button className="btn dark" onClick={(e) => (togglePause(), emit('menu')(e), setScreen('start'))}>
            <Svg d="home" /> MAIN MENU
          </button>
          <p className="meta">or press Esc</p>
        </div>
      )}
    </main>
  );
}
