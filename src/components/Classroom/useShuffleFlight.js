import { useCallback, useLayoutEffect, useRef } from 'react';
import { playPop, playShuffle } from '../../utils/classroomGameAudio';

const DURATION = 1100;
const FRAMES = 30;
const TRAILS = 2;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// Speed of the easing curve, normalised to 0..1 (drives blur and trail strength)
const speed = (t) => (t < 0.5 ? 4 * t * t : 4 * (1 - t) * (1 - t));

function ghostFrames(from, to, index, trail) {
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  const dist = Math.hypot(dx, dy);
  const bend = Math.min(90, dist * 0.18) * (index % 2 ? 1 : -1);
  // Control point of a gentle arc, relative to the destination
  const cx = dx / 2 - (dy / (dist || 1)) * bend;
  const cy = dy / 2 + (dx / (dist || 1)) * bend;
  const strength = Math.min(1, dist / 320);

  return Array.from({ length: FRAMES + 1 }, (_, i) => {
    const t = i / FRAMES;
    const p = ease(t);
    const q = 1 - p;
    const x = q * q * dx + 2 * q * p * cx;
    const y = q * q * dy + 2 * q * p * cy;
    const k = speed(t) * strength;
    const blur = trail ? k * (5 + trail * 3) : k * 3.5;
    return {
      offset: t,
      transform: `translate(${x}px, ${y}px) scale(${1 + k * 0.14})`,
      filter: `blur(${blur.toFixed(2)}px)`,
      opacity: trail ? k * (0.55 / trail) : 1,
    };
  });
}

function makeGhost(el, rect) {
  const cs = window.getComputedStyle(el);
  const ghost = document.createElement('div');
  ghost.textContent = el.textContent;
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    willChange: 'transform, filter, opacity',
    font: cs.font,
    color: cs.color,
    backgroundColor: cs.backgroundColor,
    borderRadius: cs.borderRadius,
    padding: cs.padding,
  });
  return ghost;
}

/**
 * Flies every [data-sid] element inside containerRef from its old position to its new one,
 * with motion blur and fading trails. Names with no old position start at originRef.
 * Each name gets its own sound, timed to its flight.
 * Call capture() right before changing `result`.
 */
export default function useShuffleFlight(containerRef, originRef, result, view, volume) {
  // Read through a ref so a volume change never restarts the flight
  const volumeRef = useRef(volume);
  useLayoutEffect(() => {
    volumeRef.current = volume;
  });
  const snapshotRef = useRef(null);
  const flyingRef = useRef(new Map()); // sid -> lead ghost currently in the air

  const capture = useCallback(() => {
    const positions = new Map();
    containerRef.current?.querySelectorAll('[data-sid]').forEach((el) => {
      // If re-shuffled mid-flight, continue from where the ghost is right now
      const r = (flyingRef.current.get(el.dataset.sid) || el).getBoundingClientRect();
      positions.set(el.dataset.sid, { x: r.left, y: r.top });
    });
    const btn = originRef.current?.getBoundingClientRect();
    snapshotRef.current = {
      positions,
      origin: btn ? { x: btn.left + btn.width / 2 - 30, y: btn.top + btn.height / 2 - 12 } : null,
    };
  }, [containerRef, originRef]);

  useLayoutEffect(() => {
    const snap = snapshotRef.current;
    snapshotRef.current = null;
    const container = containerRef.current;
    if (!snap || !container) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playPop(volumeRef.current);
      return undefined;
    }

    const targets = [...container.querySelectorAll('[data-sid]')];
    if (targets.length === 0) return undefined;

    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, { position: 'fixed', inset: '0', zIndex: '130', pointerEvents: 'none', overflow: 'hidden' });
    document.body.appendChild(layer);

    const flying = flyingRef.current;
    // Spread the launches so names (and their sounds) leave one by one
    const stagger = Math.min(70, 1900 / targets.length);
    const stopSound = playShuffle({ count: targets.length, stagger, duration: DURATION, volume: volumeRef.current });

    targets.forEach((el, index) => {
      const rect = el.getBoundingClientRect();
      const to = { x: rect.left, y: rect.top };
      const from = snap.positions.get(el.dataset.sid) || snap.origin;
      if (!from) return;
      el.style.opacity = '0';

      const ghosts = [];
      // Trails first so the sharp name is painted on top of them
      for (let trail = TRAILS; trail >= 0; trail -= 1) {
        const ghost = makeGhost(el, rect);
        layer.appendChild(ghost);
        ghosts.push(ghost);
        const anim = ghost.animate(ghostFrames(from, to, index, trail), {
          duration: DURATION,
          delay: index * stagger + trail * 34,
          easing: 'linear',
          fill: 'both',
        });
        if (trail === 0) {
          flying.set(el.dataset.sid, ghost);
          anim.onfinish = () => {
            el.style.opacity = '';
            flying.delete(el.dataset.sid);
            ghosts.forEach((g) => g.remove());
          };
        }
      }
    });

    const cleanup = () => {
      layer.remove();
      flying.clear();
      targets.forEach((el) => {
        el.style.opacity = '';
      });
    };
    const timer = window.setTimeout(cleanup, DURATION + targets.length * stagger + 200);
    return () => {
      window.clearTimeout(timer);
      stopSound();
      cleanup();
    };
  }, [containerRef, result, view]);

  return capture;
}
