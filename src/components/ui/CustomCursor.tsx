import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

type CursorMode = 'default' | 'button' | 'view' | 'drag' | 'sound' | 'hidden';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);
  const [inViewport, setInViewport] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const dotX = useSpring(mouseX, { stiffness: 920, damping: 48, mass: 0.25 });
  const dotY = useSpring(mouseY, { stiffness: 920, damping: 48, mass: 0.25 });

  const ringX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.55 });
  const ringY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.55 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncAbility = () => {
      const canUse = finePointer.matches && !reducedMotion.matches;
      setEnabled(canUse);
      if (canUse) {
        document.documentElement.classList.add('custom-cursor-ready');
      } else {
        document.documentElement.classList.remove('custom-cursor-ready');
      }
    };

    syncAbility();
    finePointer.addEventListener('change', syncAbility);
    reducedMotion.addEventListener('change', syncAbility);

    return () => {
      document.documentElement.classList.remove('custom-cursor-ready');
      finePointer.removeEventListener('change', syncAbility);
      reducedMotion.removeEventListener('change', syncAbility);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return 'default';

      if (target.closest('input[type="text"], input[type="email"], input[type="search"], textarea, select, [data-cursor="native"]')) {
        return 'hidden';
      }
      if (target.closest('input[type="range"]')) {
        return 'sound';
      }

      const explicit = target.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
      if (explicit === 'view' || explicit === 'drag' || explicit === 'sound' || explicit === 'button') {
        return explicit;
      }

      if (target.closest('button, a, [role="tab"], [role="button"]')) {
        return 'button';
      }

      return 'default';
    };

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setInViewport(true);
      setMode(resolveMode(e.target));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setInViewport(false);
    const handleEnter = () => setInViewport(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !inViewport || mode === 'hidden') {
    return null;
  }

  const label = mode === 'view' ? 'VIEW' : mode === 'drag' ? 'DRAG' : mode === 'sound' ? 'EQ' : null;
  const ringSize =
    mode === 'view' || mode === 'drag'
      ? 66
      : mode === 'button' || mode === 'sound'
      ? 44
      : 32;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
    >
      {/* Trailing Spring Ring / Contextual Pill */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: ringSize,
          height: ringSize,
          scale: pressed ? 0.84 : 1,
          backgroundColor:
            mode === 'view' || mode === 'drag'
              ? 'rgba(227, 30, 36, 0.92)'
              : mode === 'sound'
              ? 'rgba(227, 30, 36, 0.14)'
              : 'rgba(0, 0, 0, 0)',
          borderColor:
            mode === 'button' || mode === 'sound' || mode === 'view' || mode === 'drag'
              ? '#E31E24'
              : 'rgba(255, 255, 255, 0.42)',
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border flex items-center justify-center shadow-[0_0_16px_rgba(227,30,36,0.22)]"
      >
        {label && (
          <span className="font-mono-tech text-[10px] font-bold tracking-[0.18em] text-white select-none">
            {label}
          </span>
        )}
      </motion.div>

      {/* Center Crimson Point */}
      {!label && (
        <motion.div
          style={{ x: dotX, y: dotY }}
          animate={{ scale: pressed ? 1.8 : 1 }}
          transition={{ duration: 0.12 }}
          className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E31E24]"
        />
      )}
    </div>
  );
};
