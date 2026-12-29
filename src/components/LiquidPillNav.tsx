import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import type { TabId } from '../types';
import { IconCard, IconDeck, IconScan, IconVault } from './Icons';

interface LiquidPillNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  vaultCount: number;
}

const TABS: {
  id: TabId;
  label: string;
  Icon: React.FC<{ size?: number; strokeWidth?: number; className?: string }>;
}[] = [
  { id: 'DECK', label: 'DECK', Icon: IconDeck },
  { id: 'VAULT', label: 'VAULT', Icon: IconVault },
  { id: 'SCAN', label: 'SCAN', Icon: IconScan },
  { id: 'CARD', label: 'CARD', Icon: IconCard },
];

const PADDING = 5;

export const LiquidPillNav: React.FC<LiquidPillNavProps> = ({
  activeTab,
  onSelectTab,
  vaultCount,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState(344);
  const [isDragging, setIsDragging] = useState(false);

  const pillWidth = Math.max(60, (trackWidth - PADDING * 2) / TABS.length);
  const maxX = Math.max(0, trackWidth - PADDING * 2 - pillWidth);

  const activeIndex = TABS.findIndex((t) => t.id === activeTab);
  const pillX = useMotionValue(activeIndex * pillWidth);

  // Measure track width dynamically (responsive to any viewport up to 430px)
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) setTrackWidth(rect.width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sync pill position with activeTab when not dragging
  useEffect(() => {
    if (isDragging) return;
    const target = activeIndex * pillWidth;
    const controls = animate(pillX, target, {
      type: 'spring',
      stiffness: 420,
      damping: 30,
      mass: 0.9,
    });
    return () => controls.stop();
  }, [activeIndex, pillWidth, isDragging, pillX]);

  // Dual-layer clip-path spotlight synced pixel-precisely to pillX
  const clipPath = useTransform(pillX, (x) => {
    const innerWidth = Math.max(1, trackWidth - PADDING * 2);
    const left = Math.max(0, Math.min(innerWidth, x));
    const right = Math.max(0, innerWidth - (x + pillWidth));
    return `inset(0px ${right.toFixed(1)}px 0px ${left.toFixed(1)}px round 9999px)`;
  });

  // Subtle per-tab scale bump (1.0 -> 1.08) when the sliding pill passes its center zone
  const tabScale0 = useTransform(pillX, (x) => computeCenterScale(x, 0, pillWidth));
  const tabScale1 = useTransform(pillX, (x) => computeCenterScale(x, 1, pillWidth));
  const tabScale2 = useTransform(pillX, (x) => computeCenterScale(x, 2, pillWidth));
  const tabScale3 = useTransform(pillX, (x) => computeCenterScale(x, 3, pillWidth));
  const tabScales = [tabScale0, tabScale1, tabScale2, tabScale3];

  const dragOffsetRef = useRef(0);
  const pointerDownXRef = useRef(0);
  const movedRef = useRef(false);
  const activePointerId = useRef<number | null>(null);

  const clientXToClampedPillX = useCallback(
    (clientX: number, offset: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect) return 0;
      const raw = clientX - rect.left - PADDING - offset;
      return Math.max(0, Math.min(maxX, raw));
    },
    [maxX]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    pointerDownXRef.current = e.clientX;
    movedRef.current = false;

    const localX = e.clientX - rect.left - PADDING;
    const currentX = pillX.get();

    // If user touches inside the pill, preserve grab offset; otherwise center pill smoothly under finger
    if (localX >= currentX && localX <= currentX + pillWidth) {
      dragOffsetRef.current = localX - currentX;
    } else {
      dragOffsetRef.current = pillWidth / 2;
      const next = clientXToClampedPillX(e.clientX, dragOffsetRef.current);
      animate(pillX, next, { type: 'spring', stiffness: 520, damping: 36 });
    }
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerId.current !== e.pointerId) return;
    if (Math.abs(e.clientX - pointerDownXRef.current) > 4) {
      movedRef.current = true;
    }
    const next = clientXToClampedPillX(e.clientX, dragOffsetRef.current);
    pillX.set(next);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    activePointerId.current = null;
    setIsDragging(false);

    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;

    let targetIndex: number;
    if (!movedRef.current) {
      // Direct tap on any tab
      const tapLocalX = e.clientX - rect.left - PADDING;
      targetIndex = Math.floor(tapLocalX / pillWidth);
    } else {
      // Snap to nearest tab center from current pill position
      const center = pillX.get() + pillWidth / 2;
      targetIndex = Math.floor(center / pillWidth);
    }

    targetIndex = Math.max(0, Math.min(TABS.length - 1, targetIndex));
    const targetTab = TABS[targetIndex].id;

    animate(pillX, targetIndex * pillWidth, {
      type: 'spring',
      stiffness: 420,
      damping: 30,
      mass: 0.9,
    });

    if (targetTab !== activeTab) {
      onSelectTab(targetTab);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none pb-[max(14px,env(safe-area-inset-bottom))] pt-3 px-4 flex justify-center">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto w-full max-w-[388px] rounded-full relative select-none touch-none"
        style={{
          background: 'rgba(14, 16, 22, 0.78)',
          backdropFilter: 'blur(26px)',
          WebkitBackdropFilter: 'blur(26px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow:
            'inset 0 1px 0 0 rgba(255, 255, 255, 0.14), 0 22px 50px -14px rgba(0, 0, 0, 0.9)',
        }}
      >
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="relative h-[60px] p-[5px] rounded-full cursor-grab active:cursor-grabbing"
        >
          {/* Draggable Sliding Glass Lens (Pill) */}
          <motion.div
            style={{
              x: pillX,
              width: pillWidth,
            }}
            animate={{
              scale: isDragging ? 1.08 : 1,
            }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className="absolute top-[5px] bottom-[5px] left-[5px] rounded-full pointer-events-none z-10"
          >
            <div
              className="w-full h-full rounded-full relative overflow-hidden"
              style={{
                background: isDragging
                  ? 'linear-gradient(180deg, rgba(125,211,252,0.22) 0%, rgba(18,22,30,0.68) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(125,211,252,0.08) 100%)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: isDragging
                  ? '1px solid rgba(125, 211, 252, 0.45)'
                  : '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: isDragging
                  ? 'inset 0 1px 0 rgba(255,255,255,0.35), 0 0 24px -6px rgba(125,211,252,0.45)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 18px -6px rgba(0,0,0,0.65)',
              }}
            >
              {/* Top specular glass rim highlight */}
              <div
                className="absolute inset-x-3 top-0 h-[1px]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
                }}
              />
            </div>
          </motion.div>

          {/* Dual-Layer Container */}
          <div className="relative h-full w-full z-20 pointer-events-none">
            {/* Layer 1: Base Muted Slate Layer (#64748B) */}
            <div className="grid grid-cols-4 h-full w-full">
              {TABS.map(({ id, label, Icon }, i) => (
                <motion.div
                  key={`base-${id}`}
                  style={{ scale: tabScales[i] }}
                  className="flex flex-col items-center justify-center gap-0.5 text-[#64748B]"
                >
                  <div className="relative">
                    <Icon size={17} strokeWidth={1.5} />
                    {id === 'VAULT' && vaultCount > 0 && (
                      <span className="absolute -top-1 -right-2.5 min-w-[14px] h-[14px] px-1 rounded-full bg-white/10 border border-white/15 text-[8px] font-mono text-slate-300 flex items-center justify-center">
                        {vaultCount > 99 ? '99' : vaultCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] font-mono font-medium tracking-[0.14em]">
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Layer 2: Identical Glowing Glacier Blue Overlay Clipped to Pill X */}
            <motion.div
              aria-hidden="true"
              style={{ clipPath }}
              className="grid grid-cols-4 h-full w-full absolute inset-0"
            >
              {TABS.map(({ id, label, Icon }, i) => (
                <motion.div
                  key={`glow-${id}`}
                  style={{
                    scale: tabScales[i],
                    filter: 'drop-shadow(0 0 8px rgba(125,211,252,0.75))',
                  }}
                  className="flex flex-col items-center justify-center gap-0.5 text-[#7DD3FC]"
                >
                  <div className="relative">
                    <Icon size={17} strokeWidth={1.65} />
                    {id === 'VAULT' && vaultCount > 0 && (
                      <span className="absolute -top-1 -right-2.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#7DD3FC]/25 border border-[#7DD3FC]/60 text-[8px] font-mono text-[#E0F2FE] flex items-center justify-center">
                        {vaultCount > 99 ? '99' : vaultCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] font-mono font-semibold tracking-[0.14em]">
                    {label}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </nav>
    </div>
  );
};

function computeCenterScale(x: number, index: number, pillWidth: number): number {
  const pillCenter = x + pillWidth / 2;
  const tabCenter = index * pillWidth + pillWidth / 2;
  const dist = Math.abs(pillCenter - tabCenter);
  const ratio = Math.max(0, 1 - dist / (pillWidth * 0.72));
  return 1 + ratio * 0.08;
}
