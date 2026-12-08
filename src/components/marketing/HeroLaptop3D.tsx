import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { m, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import {
  ArrowDown, ArrowLeftRight, ArrowUp, Check, CheckCircle2, Circle, File, Folder, FolderSync, History, Monitor, Square, User,
} from 'lucide-react';
import { LogoMark } from '@/components/layout/Brand';

/**
 * EXPERIMENT — 3D laptop hero visual (Option C). Reversible: see backups/hero-before-3d-experiment/ROLLBACK.md.
 *
 * A pure CSS-3D aluminium laptop (no 3D library) showing a recreation of PH Remote Business in a remote session.
 * - Y-axis sway + gentle float via Motion (transform only, GPU friendly), paused while the hero is off-screen.
 * - Reduced motion: a still, slightly angled pose; nothing animates.
 * - The whole laptop is drawn at a fixed design size and scaled to its container, so phones get the complete
 *   laptop, and the reserved height is set before paint (no layout shift).
 * Accuracy: labels follow the real PH Business UI ("Connected", "Direct", "Control on", "Disconnect").
 * The File Transfer panel mirrors PH Business's File Transfer screen (features/transfers): its labels, direction
 * wording ("Upload", "This computer → Office PC"), status labels, byte format ("1.5 MB") and "about N s left".
 * Files, sizes and rates are that screen's example transfers; the active upload advances in real time at its rate.
 * Nothing beyond what that screen shows (no extra actions or capabilities). Device names are examples.
 */

const DESIGN_W = 640; // lid width in design px
const LID_H = 410;
const STAGE_H = 600; // lid + deck + shadow, in design px
const SIZE = 0.78; // displayed size relative to the full-width fit (about 22% smaller)

const aluminium = 'linear-gradient(160deg, #f4f4f2 0%, #dcdcd8 38%, #c7c8c4 62%, #e8e8e5 100%)';

function RemoteDesktop({ animate }: { animate: boolean }) {
  return (
    <div className="relative h-full overflow-hidden rounded-[6px] bg-[linear-gradient(155deg,#5b5047_0%,#3a332d_62%,#2c2622_100%)]">
      {/* remote Windows desktop: two app windows */}
      <div className="absolute left-[6%] top-[9%] w-[56%] rounded-[3px] bg-[#fbfaf8] shadow-lg">
        <div className="flex h-[14px] items-center justify-between border-b border-black/10 px-1.5">
          <span className="h-[3px] w-9 rounded bg-black/25" />
          <span className="flex gap-1">
            <span className="h-[3px] w-[3px] bg-black/30" />
            <span className="h-[3px] w-[3px] bg-black/30" />
          </span>
        </div>
        <div className="space-y-[5px] p-2">
          <div className="h-[5px] w-2/3 rounded bg-black/20" />
          <div className="h-[5px] w-1/2 rounded bg-black/10" />
          <div className="mt-2 grid grid-cols-3 gap-1">
            <div className="h-[22px] rounded-[2px] bg-[#a85d32]/30" />
            <div className="h-[22px] rounded-[2px] bg-black/[0.07]" />
            <div className="h-[22px] rounded-[2px] bg-black/[0.07]" />
          </div>
          <div className="h-[5px] w-3/4 rounded bg-black/10" />
          <div className="h-[5px] w-2/5 rounded bg-black/10" />
        </div>
      </div>
      <div className="absolute bottom-[16%] right-[6%] w-[40%] rounded-[3px] bg-white/95 shadow-lg">
        <div className="flex h-[12px] items-center border-b border-black/10 px-1.5">
          <span className="h-[3px] w-6 rounded bg-black/25" />
        </div>
        <div className="space-y-1 p-2">
          <div className="h-[5px] w-full rounded bg-black/10" />
          <div className="h-[5px] w-4/5 rounded bg-black/10" />
          <div className="ml-auto mt-1.5 h-[11px] w-12 rounded-[2px] bg-[#202a2f]" />
        </div>
      </div>
      {/* remote pointer, moved by the technician */}
      <m.div
        className="pointer-events-none absolute inset-0"
        initial={{ x: '58%', y: '44%' }}
        animate={animate ? { x: ['58%', '30%', '36%', '72%', '80%', '58%'], y: ['44%', '24%', '40%', '62%', '74%', '44%'] } : { x: '58%', y: '44%' }}
        transition={{ duration: 11, ease: 'easeInOut', repeat: Infinity, times: [0, 0.2, 0.36, 0.6, 0.8, 1] }}
      >
        <svg className="h-[13px] w-[13px] drop-shadow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 3l7 17 2.5-7L21 10.5z" fill="#fff" stroke="#202a2f" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </m.div>
      {/* taskbar */}
      <div className="absolute inset-x-0 bottom-0 flex h-[16px] items-center justify-center gap-[3px] bg-black/45">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={i === 1 ? 'h-[9px] w-[9px] rounded-[2px] bg-[#e8c4ad]' : 'h-[9px] w-[9px] rounded-[2px] bg-white/30'} />
        ))}
      </div>
    </div>
  );
}

/** PH Remote Business, remote session view, with the File Transfer panel docked on the right. */
function BusinessScreen({ animate }: { animate: boolean }) {
  return (
    <div className="flex h-full flex-col bg-[#1b2226] text-[#eef1f2]" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* title bar */}
      <div className="flex h-[22px] shrink-0 items-center gap-1.5 border-b border-white/10 bg-[#222a2f] pl-2.5">
        <LogoMark className="h-[11px] w-[11px]" />
        <span className="text-[9px] font-medium text-white/70">Control</span>
        <span className="ml-auto flex h-full">
          <span className="grid w-7 place-items-center text-white/40">
            <span className="h-px w-2 bg-current" />
          </span>
          <span className="grid w-7 place-items-center text-white/40">
            <span className="h-2 w-2 border border-current" />
          </span>
          <span className="grid w-7 place-items-center text-[10px] text-white/40">×</span>
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        {/* sidebar (icon rail) */}
        <nav className="flex w-[34px] shrink-0 flex-col items-center gap-2 border-r border-white/10 bg-[#1f272c] py-2.5">
          <span className="grid h-[22px] w-[22px] place-items-center rounded-[5px] bg-[#a85d32]/25 text-[#e8b694] shadow-[inset_2px_0_0_#c47a4c]">
            <Monitor className="h-3 w-3" strokeWidth={1.8} />
          </span>
          <span className="grid h-[22px] w-[22px] place-items-center text-white/45">
            <History className="h-3 w-3" strokeWidth={1.8} />
          </span>
          <span className="grid h-[22px] w-[22px] place-items-center text-white/45">
            <User className="h-3 w-3" strokeWidth={1.8} />
          </span>
        </nav>
        {/* remote control area */}
        <div className="flex min-w-0 flex-1 flex-col p-2">
          <div className="mb-1.5 flex items-center gap-1 whitespace-nowrap text-[8px] [&>span]:shrink-0">
            <span className="mr-auto !shrink truncate text-[10.5px] font-semibold">Office PC</span>
            <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#3fae6a]/18 px-1.5 py-[2px] text-[#8fdcab]">
              <Circle className="h-[5px] w-[5px] fill-current" /> Connected
            </span>
            <span className="rounded-[3px] border border-white/15 px-1.5 py-[2px] text-white/65">Direct</span>
            <span className="inline-flex items-center gap-1 rounded-[3px] bg-white/10 px-1.5 py-[2px]">
              <Check className="h-[7px] w-[7px]" /> Control on
            </span>
            <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#e5484d]/18 px-1.5 py-[2px] text-[#ff9b9e]">
              <Square className="h-[6px] w-[6px]" /> Disconnect
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <RemoteDesktop animate={animate} />
          </div>
        </div>
        {/* File Transfer panel (mirrors PH Business's File Transfer screen) */}
        <TransferPanel animate={animate} />
      </div>
      {/* status bar */}
      <div className="flex h-[15px] shrink-0 items-center gap-1.5 border-t border-white/10 bg-[#222a2f] px-2 text-[7.5px] text-white/50">
        <span className="h-[5px] w-[5px] rounded-full bg-[#3fae6a]" /> Service connected
        <span className="ml-auto">Direct</span>
      </div>
    </div>
  );
}

/* ---------- File Transfer panel ---------- */

/** Same output as PH Business formatBytes (binary units, one decimal), from a size in MB. */
function fmtMB(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  if (mb < 1) return `${(mb * 1024).toFixed(1)} KB`;
  return `${mb.toFixed(1)} MB`;
}

/** Same wording as PH Business remainingLabel. */
function leftLabel(remainingMB: number, rateMBs: number): string {
  const s = Math.ceil(Math.max(0, remainingMB) / rateMBs);
  return s < 60 ? `about ${s} s left` : `about ${Math.round(s / 60)} min left`;
}

// Example transfers from PH Business's File Transfer screen (sizes in MB, rates in MB/s).
const REPORT = { size: 48.6, start: 31.2, rate: 2.4 }; // Quarterly-Report-Q4.pdf, upload
const PHOTOS = { size: 612, start: 97, rate: 5.1 }; // Site-Photos (128 files), download
const TICK_S = 0.25;
const HOLD_S = 3.5; // how long the finished state stays before the loop restarts
const LOOP_S = (REPORT.size - REPORT.start) / REPORT.rate + HOLD_S;

// Direction colours as in PH Business: upload in the brand colour, download in blue.
const UP = 'text-[#e8b694]';
const DOWN = 'text-[#9cc8f2]';

function StatusBadge({ done }: { done: boolean }) {
  return done ? (
    <span className="shrink-0 rounded-full bg-[#3fae6a]/18 px-1.5 py-[1px] text-[7px] font-semibold text-[#8fdcab]">Completed</span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-[3px] rounded-full bg-[#2f6aa8]/25 px-1.5 py-[1px] text-[7px] font-semibold text-[#9cc8f2]">
      <span className="h-[4px] w-[4px] rounded-full bg-current" /> In progress
    </span>
  );
}

function TransferRow({
  upload, name, folder, meta, done, pct, progress,
}: { upload: boolean; name: string; folder?: boolean; meta: string; done: boolean; pct?: number; progress?: string }) {
  const Kind = folder ? Folder : File;
  return (
    <li className="rounded-[4px] border border-white/[0.08] bg-white/[0.035] px-1.5 py-[5px]">
      <div className="flex items-center gap-1.5">
        <p className="flex min-w-0 flex-1 items-center gap-1 text-[8.5px] font-semibold leading-[1.25]">
          <Kind className="h-[7px] w-[7px] shrink-0 text-white/50" />
          <span className="truncate">{name}</span>
        </p>
        <StatusBadge done={done} />
      </div>
      <p className="mt-[1px] flex items-center gap-1 truncate text-[7px] leading-[1.3] text-white/50">
        <span className={`inline-flex shrink-0 items-center gap-[2px] font-semibold ${upload ? UP : DOWN}`}>
          {upload ? <ArrowUp className="h-[7px] w-[7px]" strokeWidth={2.6} /> : <ArrowDown className="h-[7px] w-[7px]" strokeWidth={2.6} />}
          {upload ? 'Upload' : 'Download'}
        </span>
        <span className="truncate">{meta}</span>
      </p>
      {pct !== undefined && (
        <>
          <div className="mt-[5px] h-[3px] overflow-hidden rounded-full bg-white/10">
            <div className={`h-full rounded-full ${done ? 'bg-[#3fae6a]' : 'bg-[#4f8fcf]'}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-[3px] truncate font-mono text-[6.6px] tabular-nums tracking-[-0.01em] text-white/55">{progress}</p>
        </>
      )}
    </li>
  );
}

/**
 * Two active transfers between this computer and the connected Office PC, plus completed ones.
 * While on-screen (and motion is allowed) the upload advances at its own rate, finishes, shows
 * "Transfer completed", then restarts. Reduced motion shows one still frame.
 */
function TransferPanel({ animate }: { animate: boolean }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => setT((v) => (v + TICK_S >= LOOP_S ? 0 : v + TICK_S)), TICK_S * 1000);
    return () => window.clearInterval(id);
  }, [animate]);

  const sent = Math.min(REPORT.size, REPORT.start + REPORT.rate * t);
  const done = sent >= REPORT.size;
  const reportPct = done ? 100 : Math.floor((sent / REPORT.size) * 100);
  const photos = PHOTOS.start + PHOTOS.rate * t;
  const photosPct = Math.floor((photos / PHOTOS.size) * 100);

  return (
    <aside className="flex w-[212px] shrink-0 flex-col border-l border-white/10 bg-[#20282d] p-2">
      <div className="flex items-center gap-1 text-[10px] font-semibold">
        <FolderSync className="h-[10px] w-[10px] text-white/60" /> File Transfer
      </div>

      {/* Local ⇄ Remote */}
      <div className="mt-1.5 flex items-center gap-1 rounded-[4px] border border-white/10 bg-white/[0.035] px-1.5 py-[5px]">
        <div className="min-w-0 flex-1">
          <p className="text-[6px] font-semibold uppercase tracking-[0.08em] text-white/40">Local Computer</p>
          <p className="truncate text-[8.5px] font-semibold">This computer</p>
        </div>
        <ArrowLeftRight className="h-[9px] w-[9px] shrink-0 text-white/45" />
        <div className="min-w-0 flex-1 text-right">
          <p className="text-[6px] font-semibold uppercase tracking-[0.08em] text-white/40">Remote Computer</p>
          <p className="flex items-center justify-end gap-1 truncate text-[8.5px] font-semibold">
            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#3fae6a]" /> Office PC
          </p>
        </div>
      </div>

      <p className="mb-1 mt-2 text-[7px] font-semibold uppercase tracking-[0.08em] text-white/45">Active · {done ? 1 : 2}</p>
      <ul className="space-y-1">
        <TransferRow
          upload
          name="Quarterly-Report-Q4.pdf"
          meta="· This computer → Office PC"
          done={done}
          pct={reportPct}
          progress={`${reportPct}% · ${fmtMB(sent)} of ${fmtMB(REPORT.size)}${done ? '' : ` · ${leftLabel(REPORT.size - sent, REPORT.rate)}`}`}
        />
        <TransferRow
          upload={false}
          folder
          name="Site-Photos"
          meta="· Office PC → This computer"
          done={false}
          pct={photosPct}
          progress={`${photosPct}% · ${fmtMB(photos)} of ${fmtMB(PHOTOS.size)} · ${leftLabel(PHOTOS.size - photos, PHOTOS.rate)}`}
        />
      </ul>

      <p className="mb-1 mt-2 text-[7px] font-semibold uppercase tracking-[0.08em] text-white/45">Completed · {done ? 3 : 2}</p>
      <ul className="space-y-1">
        <TransferRow upload={false} name="Invoice-Template.xlsx" meta={`· ${fmtMB(0.8)}`} done />
        <TransferRow upload folder name="Drivers" meta={`· ${fmtMB(230)} · 36 files`} done />
      </ul>

      {/* completion notice */}
      <div className="mt-auto flex items-center gap-1.5 rounded-[4px] border border-[#3fae6a]/35 bg-[#3fae6a]/12 px-1.5 py-[5px]">
        <CheckCircle2 className="h-[11px] w-[11px] shrink-0 text-[#8fdcab]" />
        <div className="min-w-0">
          <p className="text-[8px] font-semibold text-[#b5ebc8]">Transfer completed</p>
          <p className="truncate text-[7px] text-white/55">{done ? 'Quarterly-Report-Q4.pdf' : 'Drivers · 36 files'} → Office PC</p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- 3D model + rotation ---------- */

const CAMERA_TILT = 20; // deg: viewpoint above the desk
const LID_OPEN = 26; // deg: lid leaned back from vertical (about 116° open); with the camera tilt the front view matches the original pose
const DECK_W = DESIGN_W * 1.04;
const DECK_D = 300; // base depth, front to back
const LID_T = 7; // lid thickness
const DECK_T = 10; // base thickness
const PIVOT_Z = 60; // the vertical spin axis runs through the middle of the footprint (base reaches +300, lid top -180)
const START_ANGLE = -14;
const STILL_ANGLE = -10; // reduced motion
const AUTO_DEG_PER_S = 15; // one full turn every 24 s
const RESUME_AFTER_MS = 2500;
// Widest rotated outline beyond the laptop's box on each side, measured over a full turn (108 design px) + margin.
const SWEEP_X = 112;
const EDGE_GAP = 24; // keep at least this many screen px between the rotating laptop and the window edge

const edgeFill = 'linear-gradient(180deg,#ececea,#c4c5c1)';
const wrapDeg = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const cosDeg = (a: number) => Math.cos((a * Math.PI) / 180);
/** Simple light from the viewer: a face darkens as it turns away. */
const shadeFor = (a: number) => 0.32 * (1 - Math.max(0, cosDeg(a)));

interface DragState {
  id: number;
  touch: boolean;
  startX: number;
  startY: number;
  x: number;
  engaged: boolean;
  prevInteraction: number;
}

export function HeroLaptop3D() {
  const wrapRef = useRef<HTMLElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const inView = useInView(wrapRef, { margin: '0px 0px -10% 0px' });
  const [scale, setScale] = useState(1);
  const [shiftX, setShiftX] = useState(0);
  const animate = inView && !reduce;

  // One angle, written by both the auto-rotation and the drag (never by a Motion animation, which would overwrite it).
  const angle = useMotionValue(reduce ? STILL_ANGLE : START_ANGLE);
  // Shading is a background alpha, not opacity: the reduced-motion CSS forces inline opacity to 1 inside .ph-scene.
  const frontShade = useTransform(angle, (a) => `rgb(0 0 0 / ${shadeFor(a)})`);
  const backShade = useTransform(angle, (a) => `rgb(0 0 0 / ${shadeFor(a + 180)})`);
  const shadowScaleX = useTransform(angle, (a) => 0.6 + 0.4 * Math.abs(cosDeg(a)));

  const drag = useRef<DragState | null>(null);
  const lastInteraction = useRef(Number.NEGATIVE_INFINITY);
  const autoOn = useRef(animate);
  useEffect(() => {
    autoOn.current = animate;
  }, [animate]);

  // Auto-rotation: continuous, from the current angle; paused while dragging and for a moment after.
  useAnimationFrame((_, delta) => {
    if (!autoOn.current || drag.current) return;
    if (performance.now() - lastInteraction.current < RESUME_AFTER_MS) return;
    angle.set(wrapDeg(angle.get() + (AUTO_DEG_PER_S * Math.min(delta, 100)) / 1000));
  });

  // While a horizontal touch drag is active, keep the page from scrolling (touch-action already limits it to pan-y).
  useEffect(() => {
    const el = hitRef.current;
    if (!el) return;
    const guard = (ev: TouchEvent) => {
      if (drag.current?.engaged && ev.cancelable) ev.preventDefault();
    };
    el.addEventListener('touchmove', guard, { passive: false });
    return () => el.removeEventListener('touchmove', guard);
  }, []);

  // Dragging across the laptop's width turns it about half a turn.
  const degPerPx = 180 / (DESIGN_W * scale);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId, touch: e.pointerType === 'touch', startX: e.clientX, startY: e.clientY, x: e.clientX,
      engaged: false, prevInteraction: lastInteraction.current,
    };
    lastInteraction.current = performance.now(); // auto-rotation pauses immediately
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.engaged) {
      const mx = Math.abs(e.clientX - d.startX);
      const my = Math.abs(e.clientY - d.startY);
      if (d.touch && my > 6 && my > mx) {
        // a vertical swipe: leave it to page scrolling
        lastInteraction.current = d.prevInteraction;
        drag.current = null;
        return;
      }
      if (mx < 3) return;
      d.engaged = true;
      e.currentTarget.dataset.dragging = 'true';
    }
    angle.set(wrapDeg(angle.get() + (e.clientX - d.x) * degPerPx));
    d.x = e.clientX;
    lastInteraction.current = performance.now();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null; // the angle stays where it is
    lastInteraction.current = performance.now();
    delete e.currentTarget.dataset.dragging;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Scale the fixed-size laptop to the available width before paint (no layout shift). Where it is aligned right
  // (lg and up), also move it left just enough that its widest rotated outline keeps clear of the window edge.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rightAligned = window.matchMedia('(min-width: 64rem)'); // Tailwind lg
    const fit = () => {
      const s = Math.min(1, el.clientWidth / (DESIGN_W * 1.12)) * SIZE;
      setScale(s);
      if (!rightAligned.matches) return setShiftX(0); // centred layouts already have room on both sides
      const room = document.documentElement.clientWidth - el.getBoundingClientRect().right;
      setShiftX(Math.max(0, Math.ceil(SWEEP_X * s + EDGE_GAP - room)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit); // position can change without a size change (centred container)
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  return (
    <figure ref={wrapRef} className="relative mx-auto w-full min-w-0 max-w-[40rem] lg:mr-0" aria-label="Illustration: the Control app on a laptop, in a remote session with control on, transferring files with the connected Office PC. Drag the laptop to rotate it.">
      {/* Hit area = the laptop's box. The stage inside is absolutely positioned so its fixed design width never widens
          the grid column. Centred on small screens, aligned right from lg. pan-y keeps vertical page scrolling on touch. */}
      <div
        ref={hitRef}
        className="relative mx-auto cursor-grab touch-pan-y select-none data-[dragging=true]:cursor-grabbing lg:mr-0"
        style={{ width: DESIGN_W * 1.12 * scale, height: STAGE_H * scale, transform: shiftX ? `translateX(${-shiftX}px)` : undefined }}
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        {/* copper key light behind the laptop */}
        <div className="pointer-events-none absolute inset-x-[8%] top-[6%] h-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(185_110_67/0.22),transparent)] blur-2xl" />
        <div className="absolute left-0 top-0" style={{ width: DESIGN_W * 1.12, height: STAGE_H, transform: `scale(${scale})`, transformOrigin: 'top left', perspective: 1700 }}>
          {/* contact shadow: narrows as the laptop turns side-on, breathes with the float */}
          <m.div
            className="absolute left-1/2"
            style={{ top: STAGE_H - 62, width: DESIGN_W * 0.98, height: 44, marginLeft: -(DESIGN_W * 0.98) / 2, scaleX: shadowScaleX }}
          >
            <m.div
              className="h-full w-full rounded-[50%] bg-[#202a2f]"
              style={{ filter: 'blur(22px)' }}
              animate={animate ? { opacity: [0.32, 0.22, 0.32], scaleX: [1, 0.94, 1] } : { opacity: 0.3, scaleX: 1 }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </m.div>
          {/* float */}
          <m.div
            className="relative"
            style={{ width: DESIGN_W * 1.12, height: STAGE_H, transformStyle: 'preserve-3d' }}
            animate={animate ? { y: [0, -9, 0] } : { y: 0 }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* camera: looking down on the desk from slightly above */}
            <div
              className="absolute"
              style={{ left: DESIGN_W * 0.06, top: 18, width: DESIGN_W, height: LID_H, transformStyle: 'preserve-3d', transformOrigin: '50% 100%', transform: `rotateX(${-CAMERA_TILT}deg)` }}
            >
              {/* spin: the whole laptop turns around a vertical axis through its footprint */}
              <m.div
                data-laptop-spin=""
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d', transformOrigin: `50% 100% ${PIVOT_Z}px`, rotateY: angle }}
              >
                {/* ---- lid, hinged at the bottom edge ---- */}
                <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transformOrigin: '50% 100%', transform: `rotateX(${LID_OPEN}deg)` }}>
                  {/* front: aluminium rim + black bezel + screen */}
                  <div className="absolute inset-0 rounded-[18px] p-[3px]" style={{ background: 'linear-gradient(135deg,#fafaf8,#bfc0bc 45%,#d9b39a 100%)', backfaceVisibility: 'hidden' }}>
                    <div className="relative h-full rounded-[15px] bg-[#0e1114] px-[14px] pb-[20px] pt-[16px]">
                      <span className="absolute left-1/2 top-[6px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#2a3136] ring-1 ring-white/5" />
                      <div className="relative h-full overflow-hidden rounded-[5px]">
                        <BusinessScreen animate={animate} />
                        {/* glass reflection */}
                        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.10)_0%,rgb(255_255_255/0.02)_32%,transparent_33%,transparent_100%)]" />
                      </div>
                    </div>
                    <m.div className="pointer-events-none absolute inset-0 rounded-[18px]" style={{ backgroundColor: frontShade }} />
                  </div>
                  {/* back: brushed aluminium with the DeskFlow mark, facing away from the screen */}
                  <div
                    className="absolute inset-0 grid place-items-center rounded-[18px]"
                    style={{ background: aluminium, transform: `translateZ(${-LID_T}px) rotateY(180deg)`, backfaceVisibility: 'hidden', boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.08)' }}
                  >
                    <LogoMark className="h-16 w-16 opacity-80" />
                    <m.div className="pointer-events-none absolute inset-0 rounded-[18px]" style={{ backgroundColor: backShade }} />
                  </div>
                  {/* edges: left, right (catching the copper light), top */}
                  <div className="absolute" style={{ left: 0, top: 12, bottom: 12, width: LID_T, background: edgeFill, transformOrigin: 'left center', transform: 'rotateY(90deg)' }} />
                  <div className="absolute" style={{ left: DESIGN_W, top: 12, bottom: 12, width: LID_T, background: 'linear-gradient(180deg,#efe6de,#c9a184)', transformOrigin: 'left center', transform: 'rotateY(90deg)' }} />
                  <div className="absolute" style={{ top: 0, left: 12, right: 12, height: LID_T, background: edgeFill, transformOrigin: '50% 0', transform: 'rotateX(-90deg)' }} />
                </div>

                {/* ---- base, lying flat on the desk ---- */}
                <div
                  className="absolute"
                  style={{ left: (DESIGN_W - DECK_W) / 2, top: LID_H, width: DECK_W, height: DECK_D, transformStyle: 'preserve-3d', transformOrigin: '50% 0', transform: 'rotateX(90deg)' }}
                >
                  {/* top: aluminium, keyboard, trackpad, hinge */}
                  <div className="absolute inset-0 rounded-b-[22px]" style={{ background: aluminium, boxShadow: 'inset 0 2px 0 rgb(255 255 255 / 0.7), inset 0 -3px 6px rgb(0 0 0 / 0.12)' }}>
                    <div className="absolute left-[18%] right-[18%] top-0 h-[8px] rounded-b-[6px]" style={{ background: 'linear-gradient(180deg,#6b6f72,#3c4043)' }} />
                    <div
                      className="absolute left-[9%] right-[9%] top-[9%] h-[46%] rounded-[8px]"
                      style={{
                        background: '#3b3f43',
                        backgroundImage:
                          'repeating-linear-gradient(90deg, transparent 0 23px, rgb(205 207 203 / 0.55) 23px 26px), repeating-linear-gradient(0deg, transparent 0 22px, rgb(205 207 203 / 0.55) 22px 25px)',
                        boxShadow: 'inset 0 1px 2px rgb(0 0 0 / 0.35), 0 0 0 3px rgb(205 207 203 / 0.55)',
                      }}
                    />
                    <div className="absolute left-1/2 top-[62%] h-[28%] w-[34%] -translate-x-1/2 rounded-[10px]" style={{ background: 'linear-gradient(180deg,#ececea,#d6d6d2)', boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.08)' }} />
                  </div>
                  {/* underside */}
                  <div className="absolute inset-0 rounded-b-[22px] bg-[#b9bab6]" style={{ transform: `translateZ(${-DECK_T}px)` }} />
                  {/* edges: back, front, left, right */}
                  <div className="absolute" style={{ top: 0, left: 0, right: 0, height: DECK_T, background: edgeFill, transformOrigin: '50% 0', transform: 'rotateX(-90deg)' }} />
                  <div className="absolute" style={{ top: DECK_D, left: 16, right: 16, height: DECK_T, background: edgeFill, transformOrigin: '50% 0', transform: 'rotateX(-90deg)' }} />
                  <div className="absolute" style={{ left: 0, top: 0, bottom: 16, width: DECK_T, background: edgeFill, transformOrigin: 'left center', transform: 'rotateY(90deg)' }} />
                  <div className="absolute" style={{ left: DECK_W, top: 0, bottom: 16, width: DECK_T, background: edgeFill, transformOrigin: 'left center', transform: 'rotateY(90deg)' }} />
                </div>
              </m.div>
            </div>
          </m.div>
        </div>
      </div>
      <figcaption className="mx-auto mt-2 text-center font-mono text-[10.5px] uppercase tracking-[0.08em] text-fg-subtle lg:mr-0" style={{ width: DESIGN_W * 1.12 * scale, transform: shiftX ? `translateX(${-shiftX}px)` : undefined }}>Illustration of the Control app · drag to rotate</figcaption>
    </figure>
  );
}
