'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { dateKey, msUntilTomorrow } from '@/game/daily';
import { CHAPTERS, LAUNCH, LEVELS, daysSince, isReleased } from '@/game/levels';
import { isUnlocked, loadSave, nextLevel, type Save } from '@/game/save';
import { setSound, soundOn } from '@/game/sfx';

interface Cleared {
  id: number;
  name: string;
  deaths: number;
  ms: number;
}

const Icon = {
  play: <path d="M7 4l13 8-13 8z" />,
  retry: <path d="M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3l5-4.5L12 1z" />,
  home: <path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z" />,
  book: <path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14" />,
  map: <path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6 0v14m6-12v14" />,
  pause: <path d="M6 4h4v16H6zm8 0h4v16h-4z" />,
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

const IDS = LEVELS.map((l) => l.id);
const fmtTime = (ms = 0) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
const fmtCountdown = (ms: number) => (ms >= 86_400_000 ? `${Math.floor(ms / 86_400_000)}d ` : '') + `${Math.floor((ms % 86_400_000) / 3_600_000)}h ${String(Math.floor((ms % 3_600_000) / 60_000)).padStart(2, '0')}m`;
// time until a level emerges from the mist (levels release at local midnight)
const releaseIn = (releaseDay: number) => msUntilTomorrow() + (releaseDay - daysSince(LAUNCH, dateKey()) - 1) * 86_400_000;

function useTick(ms: number) {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms]);
}

function ShareButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const share = async (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.blur();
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
      <Svg d="share" /> {state === 'copied' ? 'COPIED!' : state === 'failed' ? 'COPY FAILED' : 'SHARE'}
    </button>
  );
}

export default function Home() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [screen, setScreen] = useState<'start' | 'map' | 'play' | 'clear'>('start');
  const [save, setSave] = useState<Save | null>(null);
  const [level, setLevel] = useState<{ id: number; name: string; chapter: string; deaths: number; at: number } | null>(null);
  const [cleared, setCleared] = useState<Cleared | null>(null);
  const [quip, setQuip] = useState<{ text: string; n: number } | null>(null);
  const [portrait, setPortrait] = useState('');
  const [portraitPainted, setPortraitPainted] = useState(false);
  const [art, setArt] = useState<Record<string, string>>({});
  const [line, setLine] = useState<string | null>(null);
  const [titleCard, setTitleCard] = useState<{ id: number; name: string; chapter: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const [howTo, setHowTo] = useState(false);
  const [sound, setSoundState] = useState(true);
  const bg = (key: string) => (art[key] ? { backgroundImage: `url(/assets/${art[key]})` } : undefined);
  useTick(screen === 'play' ? 250 : 30_000);

  useEffect(() => {
    setSave(loadSave());
    setSoundState(soundOn());
    // read the art list ourselves so screen art starts loading before the game engine boots
    fetch('/assets/manifest.json')
      .then((r) => r.json())
      .then((entries: unknown) => {
        if (!Array.isArray(entries)) return;
        const files = entries.filter((e): e is string => typeof e === 'string');
        setArt(Object.fromEntries(files.map((e) => [e.replace(/\.(png|jpe?g|webp)$/, ''), /\.\w+$/.test(e) ? e : `${e}.png`])));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    let quipN = 0;
    let shownId = 0; // title card only when a new level begins, not on every retry
    let cardTimer: ReturnType<typeof setTimeout> | undefined;
    import('@/game/createGame').then(({ createGame }) => {
      if (cancelled || !host.current) return;
      const g = createGame(host.current);
      game.current = g;
      if (process.env.NODE_ENV !== 'production') Object.assign(window, { __game: g }); // dev-only test handle
      const ev = g.events;
      ev.on('level-ready', (d: { art: Record<string, string>; portrait: string; portraitPainted: boolean }) => {
        setArt(d.art);
        setPortrait(d.portrait);
        setPortraitPainted(d.portraitPainted);
      });
      ev.on('level-start', (d: { id: number; name: string; chapter: string; deaths: number }) => {
        setLevel({ ...d, at: Date.now() });
        setScreen('play');
        if (d.id !== shownId) {
          shownId = d.id;
          setTitleCard(d);
          clearTimeout(cardTimer);
          cardTimer = setTimeout(() => setTitleCard(null), 1500);
        }
      });
      ev.on('death', (d: { deaths: number; quip: string }) => {
        setQuip({ text: d.quip, n: ++quipN });
        setSave(loadSave());
      });
      ev.on('cleared', (d: Cleared) => {
        setCleared(d);
        setSave(loadSave());
        setScreen('clear');
      });
      ev.on('encounter', (d: { line: string }) => setLine(d.line));
      ev.on('encounterEnd', () => setLine(null));
    });
    return () => {
      cancelled = true;
      game.current?.destroy(true);
      game.current = null;
    };
  }, []);

  useEffect(() => {
    if (!quip) return;
    const t = setTimeout(() => setQuip(null), 1400);
    return () => clearTimeout(t);
  }, [quip]);

  const goto = useCallback((id: number) => {
    setPaused(false);
    setCleared(null);
    const sm = game.current?.scene;
    if (sm?.isPaused('level')) sm.resume('level');
    game.current?.events.emit('goto', { level: id });
  }, []);

  const toMenu = useCallback((to: 'start' | 'map') => {
    const sm = game.current?.scene;
    if (sm?.isPaused('level')) sm.resume('level');
    setPaused(false);
    game.current?.events.emit('menu');
    setSave(loadSave());
    setScreen(to);
  }, []);

  const togglePause = useCallback(() => {
    const sm = game.current?.scene;
    if (!sm) return;
    if (sm.isPaused('level')) sm.resume('level');
    else sm.pause('level');
    setPaused((p) => !p);
  }, []);

  const next = cleared ? LEVELS.find((l) => l.id === cleared.id + 1) : undefined;
  const today = dateKey();
  const nextOpen = next && isReleased(next, today);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen === 'play' && e.key === 'Escape') togglePause();
      if (screen === 'play' && !paused && e.key.toLowerCase() === 'r' && level) goto(level.id);
      if (screen === 'clear' && e.key === 'Enter' && next && nextOpen) goto(next.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, paused, level, next, nextOpen, goto, togglePause]);

  const blurThen = (fn: () => void) => (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.blur(); // keep Space for jumping, not re-clicking the button
    fn();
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

  const clearedCount = save ? Object.keys(save.cleared).length : 0;
  const continueId = save ? nextLevel(save, IDS) : 1;
  const continueLevel = LEVELS.find((l) => l.id === continueId)!;
  const allDone = save ? IDS.every((id) => save.cleared[id]) : false;
  const firstLocked = LEVELS.find((l) => !isReleased(l, today));

  return (
    <main className="stage">
      <div ref={host} className="game" />

      {screen === 'play' && level && (
        <>
          <div className="hud">
            <div className="hud-chip">
              <div className={`portrait sm${portraitPainted ? ' painted' : ''}`} style={portrait ? { backgroundImage: `url(${portrait})` } : undefined} />
              <div className="level-tag">
                <b>LEVEL {level.id}</b>
                <span>{level.name}</span>
              </div>
            </div>
            <div className="hud-chip">
              <span className="stat" title="Deaths on this level">
                💀 <b>{save?.deathsNow[level.id] ?? 0}</b>
              </span>
              <span className="stat" title="Time">
                ⏱ <b>{fmtTime(Date.now() - level.at)}</b>
              </span>
              <SoundBtn />
              <button className="icon-btn" onClick={togglePause} aria-label="Pause">
                <Svg d="pause" />
              </button>
            </div>
          </div>
          {level.id === 1 && (save?.deathsNow[1] ?? 0) === 0 && (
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
              <div>
                <kbd>R</kbd>
                <span>Retry</span>
              </div>
            </div>
          )}
          {quip && (
            <div className="toasts" key={quip.n}>
              <div className="toast fall">
                <b>💀 {save?.deathsNow[level.id] ?? 0}</b>
                <span>{quip.text}</span>
              </div>
            </div>
          )}
        </>
      )}

      {titleCard && screen === 'play' && (
        <div className="title-card" key={titleCard.id} aria-live="polite">
          <small>{titleCard.chapter}</small>
          <b>Level {titleCard.id}</b>
          <span>{titleCard.name}</span>
        </div>
      )}

      {screen === 'start' && (
        <div className="screen start">
          <div className="art" style={bg('start-bg')} />
          <Butterflies />
          <div className="title-block">
            <h1>
              <span className="pre">LEVEL</span>
              <span className="the">BAAHUBALI</span>
            </h1>
            <p className="tagline">
              <i />
              Nobody knows what waits at the top
              <i />
            </p>
          </div>
          <div className="top-right">
            <SoundBtn />
            <div className="best-badge">
              <span className="skull">💀</span>
              <div>
                <small>Levels cleared</small>
                <b>
                  {clearedCount} / ??
                </b>
              </div>
            </div>
          </div>
          <nav className="menu">
            <button className="btn gold" onClick={blurThen(() => goto(continueId))} autoFocus>
              <Svg d="play" /> {clearedCount ? `CONTINUE · LEVEL ${continueId}` : 'START CLIMB'}
            </button>
            {allDone && <p className="menu-note">You cleared every level the mist has revealed. The mountain keeps growing.</p>}
            {!allDone && !isReleased(continueLevel, today) && <p className="menu-note">Level {continueId} emerges from the mist in {fmtCountdown(releaseIn(continueLevel.releaseDay))}</p>}
            <button className="btn dark" onClick={blurThen(() => setScreen('map'))}>
              <Svg d="map" /> LEVELS
            </button>
            <button className="btn dark" onClick={() => setHowTo((v) => !v)} aria-expanded={howTo}>
              <Svg d="book" /> HOW TO PLAY
            </button>
            {howTo && (
              <div className="panel howto">
                <p>
                  <kbd>A</kbd>
                  <kbd>D</kbd> move · <kbd className="wide">Space</kbd> jump · <kbd>R</kbd> retry · <kbd>Esc</kbd> pause
                </p>
                <p>Reach the glowing gate. The mountain lies: floors drop, spikes wake up, gates run away. Every trap is the same next time — learn it.</p>
                <p>New levels emerge from the mist every day. What waits at the top? Nobody has seen it.</p>
              </div>
            )}
          </nav>
          <p className="lore">
            A journey of love, courage…
            <br />
            and way too many falls.
          </p>
          <p className="fine">Unofficial, non-commercial fan-game prototype.</p>
        </div>
      )}

      {screen === 'map' && save && (
        <div className="screen map">
          <div className="art" style={bg('start-bg')} />
          <div className="map-col">
            <h2 className="brush-title cream">The Climb</h2>
            <div className="summit">
              <div className="stone mist">?</div>
              <p>Nobody knows what waits above the clouds.</p>
            </div>
            {[...CHAPTERS.keys()].reverse().map((c) => (
              <section key={c} className="chapter">
                <h3>{CHAPTERS[c]}</h3>
                <div className="stones">
                  {LEVELS.filter((l) => l.chapter === c).map((l) => {
                    const done = save.cleared[l.id];
                    const released = isReleased(l, today);
                    const open = released && isUnlocked(save, IDS, l.id);
                    return (
                      <button
                        key={l.id}
                        className={`stone${done ? ' done' : ''}${open && !done ? ' current' : ''}${released ? '' : ' fog'}`}
                        disabled={!open}
                        onClick={blurThen(() => goto(l.id))}
                        title={released ? l.name : 'Still in the mist'}
                      >
                        <b>{released ? l.id : '🌫'}</b>
                        <small>{!released ? fmtCountdown(releaseIn(l.releaseDay)) : done ? `💀 ${done.deaths}` : open ? 'next' : '🔒'}</small>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            <p className="meta">Total deaths 💀 {save.totalDeaths}</p>
            <button className="btn dark" onClick={blurThen(() => setScreen('start'))}>
              <Svg d="home" /> BACK
            </button>
          </div>
        </div>
      )}

      {screen === 'clear' && cleared && (
        <div className="screen won">
          <div className="art" style={bg(cleared.id % 5 === 0 ? 'win-bg' : 'start-bg')} />
          <Butterflies />
          <div className="result-col card-center">
            <p className="kicker">Level {cleared.id} cleared</p>
            <h2 className="brush-title cream">{cleared.name}</h2>
            <div className="panel stats two">
              <div>
                <span>💀 Deaths</span>
                <b>{cleared.deaths}</b>
              </div>
              <div>
                <span>⏱ Time</span>
                <b className="gold">{fmtTime(cleared.ms)}</b>
              </div>
            </div>
            {next && nextOpen ? (
              <button className="btn gold" onClick={blurThen(() => goto(next.id))} autoFocus>
                LEVEL {next.id} <Svg d="play" />
              </button>
            ) : (
              <div className="panel daily-strip">
                {next ? (
                  <>
                    <div>
                      <b>Level {next.id}</b> is still in the mist.
                    </div>
                    <small>It emerges in {fmtCountdown(releaseIn(next.releaseDay))}. Come back and keep climbing.</small>
                  </>
                ) : (
                  <>
                    <div>The path above disappears into the clouds.</div>
                    <small>Nobody has seen the top. New levels are on their way.</small>
                  </>
                )}
              </div>
            )}
            <ShareButton text={`Level Baahubali\nLevel ${cleared.id} “${cleared.name}” cleared · 💀 ${cleared.deaths} · ⏱ ${fmtTime(cleared.ms)}\nWhat waits at the top? Nobody knows yet.`} />
            <button className="btn dark" onClick={blurThen(() => toMenu('map'))}>
              <Svg d="map" /> LEVELS
            </button>
            {firstLocked && <p className="meta">New levels emerge every day · next in {fmtCountdown(releaseIn(firstLocked.releaseDay))}</p>}
          </div>
        </div>
      )}

      {line && (
        <div className="dialogue" onClick={() => game.current?.events.emit('skip')}>
          <div className="name">Avantika</div>
          <p>{line}</p>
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
          <button className="btn dark" onClick={blurThen(() => level && goto(level.id))}>
            <Svg d="retry" /> RESTART LEVEL
          </button>
          <button className="btn dark" onClick={blurThen(() => toMenu('map'))}>
            <Svg d="map" /> LEVELS
          </button>
          <p className="meta">or press Esc</p>
        </div>
      )}
    </main>
  );
}
