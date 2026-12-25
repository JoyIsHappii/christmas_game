import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { toBlob } from 'html-to-image';
import { draw, sleigh } from './art';
import { createGame, H, rank, stages, step, W, type Game } from './game';

type IconName = 'gift' | 'sound' | 'mute' | 'play' | 'pause' | 'up' | 'down' | 'heart' | 'clock' | 'keys' | 'star' | 'download' | 'share' | 'trophy' | 'restart';
const paths: Record<IconName, string> = {
  gift: 'M3 7h14v4H3zM4 11v7h12v-7M10 7v11M10 7H7L5 5V3h3l2 4Zm0 0h3l2-2V3h-3l-2 4Z',
  sound: 'M3 8h3l4-4v12l-4-4H3zM13 7l2 2v2l-2 2m2-9 3 3v6l-3 3',
  mute: 'M3 8h3l4-4v12l-4-4H3zm10 0 5 5m0-5-5 5',
  play: 'M6 3l11 7-11 7z', pause: 'M6 4v12m8-12v12',
  up: 'M4 11l6-6 6 6m-6-6v11', down: 'M4 9l6 6 6-6m-6 6V4',
  heart: 'M2 5h3V3h3v2h4V3h3v2h3v6h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2z',
  clock: 'M6 2h8v2h4v12h-4v2H6v-2H2V4h4zM10 5v5h4',
  keys: 'M2 5h16v11H2zM5 8h2m2 0h2m2 0h2M5 11h2m2 0h2m2 0h2m-7 2h6',
  star: 'M10 1v18M1 10h18M5 5l10 10M15 5 5 15',
  download: 'M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4',
  share: 'M10 13V2M6 6l4-4 4 4M5 8H3v10h14V8h-2',
  trophy: 'M6 3h8v8l-4 3-4-3zM6 5H2v4l4 2m8-6h4v4l-4 2m-4 3v3m-4 1h8',
  restart: 'M4 8a7 7 0 1 1 0 6M3 3v6h6',
};
function Icon({ name, size = 20, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={name === 'gift' ? 1.45 : 1.6} strokeLinejoin="miter" className="shrink-0"><path d={paths[name]} /></svg>;
}
function Flake({ className = '' }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 15 15" className={className} width="15" height="15" fill="currentColor"><path d="M7 0h1v5h1V4h2V2h2v2h-2v2H9v1h6v1H9v1h2v2h2v2h-2v-2H9V9H8v6H7V9H6v2H4v2H2v-2h2V9h2V8H0V7h6V6H4V4H2V2h2v2h2v2h1z" /></svg>;
}
const button = 'inline-flex min-h-11 items-center justify-center gap-2 border border-[#465a81] bg-[#172341] px-4 font-mono text-sm font-semibold text-[#e1e9f7] hover:border-[#a7bce3] hover:bg-[#233354] active:translate-y-px';
const primary = 'inline-flex min-h-12 items-center justify-center gap-3 border-2 border-[#ff879c] bg-[#ff4d6d] px-6 font-pixel text-[clamp(12px,1.25vw,16px)] text-[#200e27] shadow-[0_5px_0_#8f2348,0_8px_0_#10132d] hover:bg-[#ff7790] active:translate-y-1 active:shadow-[0_1px_0_#8f2348]';
const panel = 'border border-[#344768] bg-[#111c36]';
const instructions = [
  { icon: 'up', title: 'Fly Higher', key: '↑' },
  { icon: 'down', title: 'Fly Lower', key: '↓' },
  { icon: 'gift', title: 'Drop Present', key: 'SPACE' },
] as const;
function readLocal(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function saveLocal(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* Storage can be disabled. */ } }
function timeText(t: number) {
  const s = Math.ceil(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function Hud({ g }: { g: Game }) {
  const value = 'block font-arcade text-[25px] leading-[1.05] sm:text-[32px]';
  const label = 'text-[12px] sm:text-sm font-mono uppercase tracking-wide text-[#b7c7e4]';
  return <div className="grid grid-cols-6 gap-x-3 gap-y-2 border-b border-[#394e72] bg-[#101a32] px-3 py-3 sm:grid-cols-5 sm:px-6">
    <div className="col-span-2 sm:col-span-1"><span className={label}>Stage {g.level + 1}/3</span><strong className={`${value} text-[#e5ecff]`}>{stages[g.level].name}</strong></div>
    <div className="col-span-2 sm:col-span-1"><span className={label}>Score</span><strong className={`${value} text-[#ffd166]`}>{String(g.score).padStart(5, '0')}</strong></div>
    <div className="col-span-2 sm:col-span-1"><span className={label}>Deliveries</span><strong className={`${value} text-[#83efc8]`}>{g.count}/{stages[g.level].goal}</strong></div>
    <div className="col-span-2 sm:col-span-1"><span className={label}>Lives</span><div className="mt-1 flex gap-1" aria-label={`${g.lives} lives`}>{[0,1,2].map(i=><span key={i} className={i<g.lives?'text-[#ff728d]':'text-[#59698c]'}><Icon name="heart" size={17} fill={i<g.lives} /></span>)}</div></div>
    <div className="col-span-4 sm:col-span-1"><span className={label}>Until sunrise</span><strong className={`${value} flex items-center gap-2 ${g.time<12?'text-[#ff8297]':'text-[#e5ecff]'}`}><Icon name="clock" size={16}/>{timeText(g.time)}</strong></div>
  </div>;
}
function ResultCard({ g, card }: { g: Game; card: React.RefObject<HTMLDivElement | null> }) {
  const logo = `data:image/png;base64,${resultArt()}`;
  return <div ref={card} className="relative overflow-hidden border-2 border-[#567092] bg-[#121e3b] px-4 py-4 text-center text-[#f7f3e8] [background-image:radial-gradient(#42567f_1px,transparent_1px)] [background-size:17px_17px]">
    <div className="font-pixel text-[12px] leading-[1.7] text-[#ffd166]">SANTA’S CHRISTMAS DELIVERY</div>
    <img src={logo} alt="" className="mx-auto h-[50px] w-[156px] [image-rendering:pixelated]" />
    <div className="font-arcade text-[28px] leading-none text-[#8af4cc]">{rank(g)}</div>
    <div className="my-2 flex justify-center gap-7 font-mono text-sm"><span><b className="text-[#ffd166]">{g.score}</b> score</span><span><b className="text-[#ffd166]">{g.total}/23</b> delivered</span></div>
    <p className="font-mono text-sm text-[#cbd8ed]">{g.phase==='won'?'Christmas magic, delivered.':'A little Christmas magic goes a long way.'}</p>
  </div>;
}
let cachedArt = '';
function resultArt() {
  if (!cachedArt) {
    const canvas = document.createElement('canvas'); canvas.width=94; canvas.height=30;
    const c = canvas.getContext('2d'); if (c) sleigh(c,24,14,.93);
    cachedArt=canvas.toDataURL().split(',')[1];
  }
  return cachedArt;
}
export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<Game | undefined>(undefined);
  const [view, setView] = useState<Game>();
  const input = useRef({ up:false, down:false, drop:false });
  const [sound, setSound] = useState(() => readLocal('santa-sound') !== 'off');
  const audio = useRef<AudioContext | null>(null);
  const soundEnabled = useRef(sound);
  const [best, setBest] = useState(() => Number(readLocal('santa-best')) || 0);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const modalButton = useRef<HTMLButtonElement>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  function unlockAudio() {
    if (!soundEnabled.current || !window.AudioContext) return;
    try { audio.current ??= new AudioContext(); void audio.current.resume().catch(()=>{}); } catch { /* Silent mode is always playable. */ }
  }
  function toggleSound() {
    soundEnabled.current = !sound;
    setSound(!sound); saveLocal('santa-sound', !sound?'on':'off');
    if (!sound) unlockAudio();
  }
  function start() {
    unlockAudio(); input.current = {up:false,down:false,drop:false};
    const g=createGame(); active.current=g; setView({...g}); setNotice('');
    requestAnimationFrame(()=>pauseButton.current?.focus());
  }
  function pause() {
    const g=active.current;
    if (!g || (g.phase!=='playing' && g.phase!=='paused')) return;
    input.current={up:false,down:false,drop:false};
    g.phase=g.phase==='paused'?'playing':'paused'; setView({...g});
    if (g.phase==='playing') requestAnimationFrame(()=>pauseButton.current?.focus());
  }
  function menu() {
    active.current=undefined; setView(undefined); setNotice('');
    requestAnimationFrame(()=>startButton.current?.focus());
  }
  const overlay = view?.phase === 'paused' || view?.phase === 'won' || view?.phase === 'lost';
  useEffect(() => { if (overlay) modalButton.current?.focus(); }, [overlay]);
  useEffect(() => {
    const keys: Record<string, 'up'|'down'|'drop'> = { ArrowUp:'up', ArrowDown:'down', Space:'drop' };
    const down = (e: KeyboardEvent) => {
      const g=active.current;
      if (e.code==='Tab' && dialog.current) {
        const controls = [...dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')];
        if (!controls.length) return;
        const first=controls[0], last=controls[controls.length-1];
        if (e.shiftKey && (document.activeElement===first || !dialog.current.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement===last || !dialog.current.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
        return;
      }
      if (!g) return;
      if ((e.code==='Escape' || e.code==='KeyP') && !e.repeat) { e.preventDefault(); pause(); return; }
      if (g.phase!=='playing' || !keys[e.code]) return;
      e.preventDefault(); input.current[keys[e.code]]=true;
    };
    const up = (e: KeyboardEvent) => { if(keys[e.code]) input.current[keys[e.code]]=false; };
    const blur = () => { input.current={up:false,down:false,drop:false}; if(active.current?.phase==='playing') pause(); };
    const hidden = () => { if(document.hidden) blur(); };
    window.addEventListener('keydown',down); window.addEventListener('keyup',up); window.addEventListener('blur',blur);
    document.addEventListener('visibilitychange',hidden);
    return () => { window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); window.removeEventListener('blur',blur); document.removeEventListener('visibilitychange',hidden); };
  }, []);
  useEffect(() => {
    let raf=0, previous=0, lastUpdate=0;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const compact=matchMedia('(max-width: 639px)');
    const tick = (now: number) => {
      const g=active.current;
      const phase=g?.phase, score=g?.score, lives=g?.lives;
      if(g) {
        step(g, Math.min((now-(previous||now))/1000,.034), input.current);
        if(g.sound) {
          const ac=audio.current;
          if(soundEnabled.current && ac?.state==='running') {
            const notes = { drop:[430], score:[520,660,790], hit:[160,91], stage:[520,660,790,1040] }[g.sound];
            notes.forEach((f,i)=>{
              const osc=ac.createOscillator(), gain=ac.createGain(), start=ac.currentTime+i*.075;
              osc.type='triangle'; osc.frequency.value=f; gain.gain.setValueAtTime(.075,start);
              gain.gain.exponentialRampToValueAtTime(.001,start+.12);
              osc.connect(gain); gain.connect(ac.destination); osc.start(start); osc.stop(start+.13);
            });
          }
          g.sound='';
        }
        if ((g.phase==='won' || g.phase==='lost') && phase!==g.phase) {
          setBest(old=>{ const n=Math.max(old,g.score); saveLocal('santa-best',String(n)); return n; });
        }
        if(phase!==g.phase || score!==g.score || lives!==g.lives || ((g.phase==='playing'||g.phase==='transition') && now-lastUpdate>120)) {
          setView({...g}); lastUpdate=now;
        }
      }
      const ctx=canvas.current?.getContext('2d');
      if(ctx) draw(ctx,reduced.matches?0:g?g.elapsed:now/1000,g,compact.matches);
      previous=now; raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  function hold(key: keyof typeof input.current, e: PointerEvent<HTMLButtonElement>) {
    if (active.current?.phase!=='playing') return;
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); input.current[key]=true;
  }
  async function exportResult(share: boolean) {
    if (!view || !card.current) return;
    setBusy(true); setNotice('');
    const text=`Santa’s Christmas Delivery • ${rank(view)} • ${view.score} points • ${view.total}/23 presents delivered. Can you beat my run?`;
    try {
      if (share) {
        if (navigator.share) {
          try { await navigator.share({ title:"Santa's Christmas Delivery", text }); setNotice('Result shared.'); return; }
          catch (error) { if (error instanceof Error && error.name==='AbortError') return; }
        }
        try { await navigator.clipboard.writeText(text); setNotice('Result copied to clipboard.'); }
        catch { setNotice(text); }
      } else {
        await document.fonts.ready;
        let blob: Blob | null;
        try { blob=await toBlob(card.current,{pixelRatio:3}); }
        catch { blob=await toBlob(card.current,{pixelRatio:3,skipFonts:true}); }
        if (!blob) throw new Error('No image generated');
        const url=URL.createObjectURL(blob), link=document.createElement('a');
        link.href=url; link.download='santas-christmas-delivery.png'; link.click();
        window.setTimeout(()=>URL.revokeObjectURL(url),1500); setNotice('Score card downloaded.');
      }
    } catch { setNotice('The image couldn’t be exported. Please try again.'); }
    finally { setBusy(false); }
  }
  const finished = view?.phase === 'won' || view?.phase === 'lost';

  return <div className="min-h-screen bg-[#0a1023] text-[#f7f3e8] [background-image:radial-gradient(ellipse_at_50%_35%,#142341_0%,transparent_72%),radial-gradient(#324771_1px,transparent_1px)] [background-size:auto,29px_29px]">
    <main className="mx-auto max-w-[1184px] px-4 pt-6 pb-5 sm:px-8 sm:pt-9">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center border border-[#8e3c60] bg-[#2b1b38] text-[#ff7793] shadow-[2px_2px_0_#080c1a] sm:size-11"><Icon name="gift" size={24} /></span>
          <div>
            <div className="font-pixel text-[12px] leading-relaxed text-[#f7f3e8] sm:text-[13px]">NORTH POLE ARCADE</div>
            <div className="mt-0.5 font-mono text-sm text-[#aebfdf]">Holiday Edition <span className="text-[#ff8097]">✦</span> EST. 1992</div>
          </div>
        </div>
        <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label="Sound effects" className={`${button} px-3 sm:px-4`}><Icon name={sound?'sound':'mute'} size={19}/><span className="hidden min-[380px]:inline">SOUND {sound?'ON':'OFF'}</span></button>
      </header>

      <section aria-label="Santa's Christmas Delivery game" className="relative border-2 border-[#405377] bg-[#0e1830] p-1.5 shadow-[0_0_0_3px_#090e20,0_8px_0_#060b1a,0_18px_40px_#060a19] sm:p-2">
        {['top-[-2px] left-[-2px] border-t-2 border-l-2','top-[-2px] right-[-2px] border-t-2 border-r-2','bottom-[-2px] left-[-2px] border-b-2 border-l-2','bottom-[-2px] right-[-2px] border-b-2 border-r-2'].map(s=><span key={s} aria-hidden="true" className={`pointer-events-none absolute z-10 size-3 border-[#8499bd] ${s}`}/>)}
        <div className="border border-[#34496f]">
          {view && <Hud g={view}/>}
          <div className={`relative isolate overflow-hidden bg-[#101b36] ${view?'':'min-h-[355px] sm:min-h-[430px]'}`}>
            <canvas ref={canvas} width={W} height={H} aria-label={view?'Side-scrolling view of Santa, his sleigh, and the delivery targets':'Pixel-art Santa and reindeer over a snowy village'} role="img" className={`block h-auto w-full [image-rendering:pixelated] ${view?'':'max-sm:absolute max-sm:bottom-0 max-sm:left-1/2 max-sm:w-[720px] max-sm:max-w-none max-sm:-translate-x-1/2 sm:absolute sm:h-full sm:object-cover lg:static lg:h-auto'}`}/>
            <div className="pointer-events-none absolute inset-0 opacity-20 [background:repeating-linear-gradient(transparent_0_3px,#070b22_3px_4px)]" aria-hidden="true"/>
            {!view && <div className="absolute inset-0 flex flex-col items-center px-3 pt-8 text-center sm:pt-[5%]">
              <div className="mb-4 flex items-center gap-2 border border-[#72496b] bg-[#311d39] px-3 py-1.5 font-mono text-sm font-bold tracking-[.09em] text-[#ff9caf] sm:mb-6"><Flake className="size-3"/> A HOLIDAY ARCADE GAME <Flake className="size-3"/></div>
              <h1 className="font-pixel text-[clamp(17px,4.2vw,53px)] leading-[1.45] tracking-[-.055em] [text-shadow:0_4px_0_#653958,0_7px_0_#17132f]"><span className="block">SANTA’S CHRISTMAS</span><span className="mt-1 block text-[#ffd166] [text-shadow:0_4px_0_#a95c4d,0_8px_0_#201634]">DELIVERY</span></h1>
              <p className="mt-4 max-w-[30ch] font-arcade text-[22px] leading-[1.02] text-[#e5ecfa] [text-shadow:2px_2px_#10162e] sm:mt-5 sm:max-w-none sm:text-[26px]">One night. Hundreds of presents. Can you save Christmas?</p>
              <button ref={startButton} onClick={start} className={`${primary} mt-5 sm:mt-6 sm:min-h-[58px] sm:px-8`}><Icon name="play" fill size={17}/> START GAME</button>
              <div className="mt-4 flex items-center gap-2 bg-[#10182f]/90 px-2 py-1 font-mono text-sm text-[#d6e0f0] sm:mt-5"><Icon name="trophy" size={15}/> BEST: <span className="font-bold text-[#ffd166]">{String(best).padStart(5,'0')}</span></div>
            </div>}
            {view?.phase === 'transition' && <div className="absolute inset-0 grid place-items-center bg-[#090e25]/75 text-center" role="status">
              <div className="px-3 font-arcade text-2xl text-[#e6edff] sm:text-3xl"><p className="mb-3 font-pixel text-[clamp(13px,3vw,25px)] text-[#83efc8]">STAGE CLEAR!</p><p>Next stop: {stages[view.level+1].name}</p></div>
            </div>}
          </div>
          {view && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#394e72] bg-[#111c36] p-2 sm:px-4">
            <div className="flex gap-2">
              {instructions.map(({icon,title},i)=>{
                const key=(['up','down','drop'] as const)[i];
                return <button key={key} type="button" aria-label={title} disabled={view.phase!=='playing'} onPointerDown={e=>hold(key,e)} onLostPointerCapture={()=>{ input.current[key]=false; }} onPointerUp={()=>{ input.current[key]=false; }} onPointerCancel={()=>{ input.current[key]=false; }} onKeyDown={e=>{ if(e.code==='Enter') input.current[key]=true; }} onKeyUp={e=>{ if(e.code==='Enter') input.current[key]=false; }} onBlur={()=>{ input.current[key]=false; }} className={`${button} min-w-11 touch-none px-2 disabled:opacity-60`}><Icon name={icon} size={17}/><span className="hidden sm:inline">{title}</span></button>;
              })}
            </div>
            <button ref={pauseButton} onClick={pause} disabled={view.phase!=='playing'} className={`${button} disabled:opacity-60`}><Icon name="pause" size={17}/> Pause</button>
          </div>}
        </div>
      </section>

      <section aria-label="Game controls and delivery tip" className={`${panel} mt-6 grid sm:mt-7 lg:grid-cols-[1fr_318px]`}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-5 xl:gap-x-8">
          <h2 className="flex items-center gap-2 whitespace-nowrap font-pixel text-[12px] leading-relaxed text-[#a6bbef]"><Icon name="keys" size={21}/> HOW TO PLAY</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 sm:gap-x-6">
            {instructions.map(({title,key})=><div key={key} className="flex items-center gap-2">
              <kbd className="inline-grid h-8 min-w-8 place-items-center rounded-[3px] border border-[#576b90] border-b-[3px] bg-[#223251] px-2 font-mono text-sm font-bold text-[#f0f4ff]">{key}</kbd><span className="font-mono text-sm text-[#d4def2]">{title}</span>
            </div>)}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-[#344768] bg-[#191f36] px-4 py-3 lg:border-t-0 lg:border-l">
          <span className="grid size-8 shrink-0 place-items-center border border-[#796240] bg-[#362b32] text-[#ffd166]"><Icon name="star" size={16}/></span>
          <p className="font-mono text-sm leading-snug text-[#e6ddc9]"><strong className="text-[#ffd166]">TIP:</strong> Aim for glowing chimneys!</p>
        </div>
      </section>
      <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#263758] pt-4 font-mono text-sm text-[#aabbdc]">
        <a href="https://joyishappii-portfolio.netlify.app" className="group inline-flex min-h-11 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden border border-[#576b90] bg-[#223251] group-hover:border-[#ffd166] [&:has(img[hidden])>svg]:block">
            <img src="/joy-avatar.png" alt="" width="34" height="34" onError={e=>{ e.currentTarget.hidden=true; }} className="[image-rendering:pixelated]" />
            <Flake className="hidden size-4 text-[#a6baff]" />
          </span>
          <span>Made by <span className="text-[#ffd166] underline underline-offset-4 group-hover:text-[#f7f3e8]">joy.is.happii</span></span>
        </a>
        <span className="flex items-center gap-2"><span className="size-2 bg-[#70e7b5] shadow-[0_0_8px_#70e7b588]"/> ARCADE READY</span>
      </footer>

      {overlay && view && <div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-[#090e20]/90 p-3 sm:p-5">
        <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="dialog-title" className={`${panel} my-auto grid w-full max-w-[500px] gap-4 border-2 p-4 text-center shadow-[0_5px_0_#070b18] sm:p-6`}>
          <h2 id="dialog-title" className="font-pixel text-[clamp(13px,3vw,20px)] leading-relaxed text-[#ffd166]">{view.phase==='won'?'CHRISTMAS SAVED!':finished?'GAME OVER':'GAME PAUSED'}</h2>
          <p className="font-mono text-sm text-[#c1cfe6]">{view.phase==='won'?'Santa made it home after delivering all 23 presents.':finished?view.reason:'Your sleigh is on standby. Take a breath, then back to the skies!'}</p>
          {finished && <ResultCard g={view} card={card}/>}
          {finished && view.foundHappiiHouse && <div className="flex flex-wrap items-center justify-between gap-x-3 border border-[#805075] bg-[#2b1b36] px-3 py-1.5 text-left">
            <p className="flex items-center gap-2 py-2 font-mono text-sm font-semibold text-[#ffacc8]"><Icon name="heart" size={16} fill /> You found Happii House!</p>
            <a href="https://interactive-resume-joy.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Visit Joy’s interactive résumé (opens in a new tab)" className="inline-flex min-h-11 items-center font-mono text-sm text-[#f7f3e8] underline underline-offset-4 hover:text-[#ffacc8]">Visit Joy’s interactive résumé ↗</a>
          </div>}
          {finished && <div className="flex flex-wrap justify-center gap-2">
            <button className={button} disabled={busy} onClick={()=>void exportResult(false)}><Icon name="download" size={16}/> Download PNG</button>
            <button className={button} disabled={busy} onClick={()=>void exportResult(true)}><Icon name="share" size={16}/> Share result</button>
          </div>}
          {finished && (notice || busy) && <p role="status" className="select-text text-sm text-[#c9e5ef]">{busy?'Preparing your result…':notice}</p>}
          <div className="flex flex-wrap justify-center gap-3 pb-1">
            <button ref={modalButton} className={primary} onClick={finished?start:pause}><Icon name={finished?'restart':'play'} size={16}/> {finished?'PLAY AGAIN':'RESUME'}</button>
            {!finished && <button className={button} onClick={start}><Icon name="restart" size={16}/> Restart</button>}
            <button className={button} onClick={menu}>Title screen</button>
          </div>
        </div>
      </div>}
    </main>
  </div>;
}
