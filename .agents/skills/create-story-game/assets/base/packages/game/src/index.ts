import './style.css';
import { es, en, type Locale } from './i18n';
export type { Locale } from './i18n';
export interface Note { beat: number; frequency: number; }
export interface GameOptions {
  root: HTMLElement;
  locale: Locale;
  title: string;
  mode?: 'blank' | 'violin';
  bpm?: number;
  notes?: readonly Note[];
  progressKey: string;
  storage?: { load(key: string): unknown; save(key: string, value: unknown): void };
  onComplete?: (result: { hits: number; total: number }) => void;
}
export interface GameHandle { pause(): void; resume(): void; setMuted(muted: boolean): void; destroy(): void; }
const exercise: readonly Note[] = [392, 440, 494, 440, 392, 330, 392, 440].map((frequency, index) => ({ beat: index * 2 + 4, frequency }));

export function createGame(options: GameOptions): GameHandle {
  const { root, locale, storage, progressKey } = options;
  const t = locale === 'en' ? en : es;
  const notes = options.notes ?? exercise;
  const bpm = options.bpm ?? 72;
  if (!notes.length || !Number.isFinite(bpm) || bpm < 30 || bpm > 240 || notes.some((n, i) => !Number.isFinite(n.beat) || n.beat < 0 || !Number.isFinite(n.frequency) || n.frequency <= 0 || (i > 0 && n.beat <= notes[i - 1].beat))) throw new Error('Invalid exercise');
  const abort = new AbortController();
  let audio: AudioContext | undefined;
  let muted = false, running = false, paused = false, destroyed = false;
  let frame = 0, last = 0, elapsed = 0, hits = 0, index = 0;
  let best = 0;
  try { const loaded = storage?.load(progressKey); if (typeof loaded === 'object' && loaded && 'best' in loaded && Number.isInteger(loaded.best) && Number(loaded.best) >= 0 && Number(loaded.best) <= notes.length) best = Number(loaded.best); } catch {}
  root.classList.add('story-game');
  root.lang = locale;
  root.innerHTML = `<section class="sg-shell"><header class="sg-header"><span class="sg-kicker"></span><h1 class="sg-title"></h1></header><div class="sg-toolbar"><button type="button" data-pause></button><button type="button" data-sound></button></div><p class="sg-hint"></p><div class="sg-stage" aria-hidden="true"><div class="sg-strings"></div><span class="sg-target"></span><span class="sg-note">♪</span></div><p class="sg-feedback" role="status" aria-live="polite"></p><div class="sg-progress" role="progressbar" aria-valuemin="0"><span></span></div><div class="sg-actions"><button type="button" class="sg-start" data-start></button><button type="button" class="sg-bow" data-bow></button></div><p class="sg-best"></p><p class="sg-keyboard"></p><p class="sg-exercise"></p></section>`;
  const el = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  el('.sg-title').textContent = options.title;
  el('.sg-kicker').textContent = options.mode === 'violin' ? t.practice : t.ready;
  el('.sg-hint').textContent = options.mode === 'violin' ? t.hint : t.blank;
  el('.sg-keyboard').textContent = t.keyboard;
  el('.sg-exercise').textContent = t.exercise;
  el('[data-start]').textContent = t.start;
  el('[data-bow]').textContent = t.bow;
  el('.sg-progress').setAttribute('aria-label', t.notes);
  el('.sg-progress').setAttribute('aria-valuemax', String(notes.length));
  const note = el('.sg-note');
  const feedback = el('.sg-feedback');
  function status() {
    el('[data-pause]').textContent = paused ? t.resume : t.pause;
    el('[data-pause]').setAttribute('aria-pressed', String(paused));
    el('[data-sound]').textContent = `${t.sound}: ${muted ? t.off : t.on}`;
    el('[data-sound]').setAttribute('aria-pressed', String(!muted));
    el<HTMLButtonElement>('[data-pause]').disabled = !running;
    el<HTMLButtonElement>('[data-bow]').disabled = !running || paused;
    el<HTMLButtonElement>('[data-start]').disabled = running;
    el('.sg-best').textContent = `${t.saved}: ${best} / ${notes.length} ${t.notes}`;
  }
  function unlockAudio() {
    if (muted || destroyed) return;
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
  }
  function tone(frequency: number) {
    if (!audio || muted || audio.state !== 'running') return;
    const voice = audio.createOscillator(), gain = audio.createGain(), filter = audio.createBiquadFilter();
    voice.type = 'sawtooth'; voice.frequency.value = frequency;
    filter.type = 'lowpass'; filter.frequency.value = 1800;
    const now = audio.currentTime;
    gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(.055, now + .06); gain.gain.linearRampToValueAtTime(0, now + .45);
    voice.connect(filter).connect(gain).connect(audio.destination); voice.start(); voice.stop(now + .5);
    voice.onended = () => { voice.disconnect(); gain.disconnect(); filter.disconnect(); };
  }
  function finish() {
    running = false; note.hidden = true;
    best = Math.max(best, hits);
    try { storage?.save(progressKey, { version: 1, best }); } catch {}
    feedback.textContent = `${t.finished} ${hits} / ${notes.length}`;
    status(); options.onComplete?.({ hits, total: notes.length });
  }
  function next() {
    index++;
    el('.sg-progress').setAttribute('aria-valuenow', String(index));
    el('.sg-progress > span').style.width = `${index / notes.length * 100}%`;
    if (index === notes.length) finish();
  }
  function tick(now: number) {
    if (destroyed || !running || paused) return;
    elapsed += Math.min(now - last, 100); last = now;
    const beat = elapsed * bpm / 60000;
    if (beat > notes[index].beat + .65) { feedback.textContent = t.again; next(); }
    if (!running) return;
    const distance = notes[index].beat - beat;
    note.style.left = `${Math.max(3, Math.min(93, 22 + distance * 19))}%`;
    el('.sg-target').classList.toggle('is-ready', Math.abs(distance) < .65);
    frame = requestAnimationFrame(tick);
  }
  function play() {
    if (!running || paused || destroyed) return;
    unlockAudio();
    const delta = Math.abs(notes[index].beat - elapsed * bpm / 60000);
    if (delta <= .65) { tone(notes[index].frequency); hits++; feedback.textContent = t.lovely; next(); }
  }
  function pause() { if (!running || paused || destroyed) return; paused = true; cancelAnimationFrame(frame); void audio?.suspend().catch(() => {}); status(); }
  function resume() { if (!running || !paused || destroyed || document.hidden) return; paused = false; unlockAudio(); last = performance.now(); frame = requestAnimationFrame(tick); status(); }
  function setMuted(value: boolean) { muted = value; if (muted) void audio?.suspend().catch(() => {}); else if (!paused) unlockAudio(); status(); }
  el('[data-start]').addEventListener('click', () => {
    if (options.mode !== 'violin' || destroyed) return;
    unlockAudio(); index = 0; elapsed = 0; hits = 0; paused = false; running = true; note.hidden = false;
    feedback.textContent = t.count; el('.sg-progress > span').style.width = '0%'; el('.sg-progress').setAttribute('aria-valuenow', '0');
    last = performance.now(); frame = requestAnimationFrame(tick); status(); el('[data-bow]').focus();
  }, { signal: abort.signal });
  el('[data-bow]').addEventListener('pointerdown', event => { if (event.button === 0) { event.preventDefault(); play(); } }, { signal: abort.signal });
  el('[data-bow]').addEventListener('click', event => { if (event.detail === 0) play(); }, { signal: abort.signal });
  root.addEventListener('keydown', event => {
    if (event.code === 'Space' && !(event.target as HTMLElement).closest('button,select,input')) { event.preventDefault(); if (!event.repeat) play(); }
    if (event.code === 'Escape') { if (paused) resume(); else pause(); }
  }, { signal: abort.signal });
  el('[data-pause]').addEventListener('click', () => paused ? resume() : pause(), { signal: abort.signal });
  el('[data-sound]').addEventListener('click', () => setMuted(!muted), { signal: abort.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal: abort.signal });
  const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause(); }); observer.observe(root);
  root.tabIndex = 0;
  note.hidden = true;
  if (options.mode !== 'violin') { el('.sg-stage').hidden = true; el('.sg-actions').hidden = true; el('.sg-keyboard').hidden = true; el('.sg-exercise').hidden = true; }
  status();
  return { pause, resume, setMuted, destroy() {
    if (destroyed) return;
    destroyed = true; cancelAnimationFrame(frame); abort.abort(); observer.disconnect(); void audio?.close().catch(() => {});
    root.replaceChildren(); root.classList.remove('story-game'); root.removeAttribute('tabindex'); root.removeAttribute('lang');
  } };
}
