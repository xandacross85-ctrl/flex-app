import React, { useMemo, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import type { CatalogItem, CurrencyCode, ItemCategory } from '../types';
import {
  CATALOG_ITEMS,
  CATEGORY_META,
  CATEGORY_ORDER,
  calculateEntryValuation,
} from '../data/catalog';
import { formatMoney, formatUc } from '../utils/currency';
import {
  IconCheck,
  IconPlus,
  IconRefresh,
  IconUndo,
  IconX,
  ItemMotifIcon,
} from './Icons';

interface DeckViewProps {
  decisions: Record<string, 'added' | 'skipped'>;
  canUndo: boolean;
  currency: CurrencyCode;
  usdRate: number;
  valuationMode: 'market' | 'spend';
  onAdd: (itemId: string, level: number) => void;
  onSkip: (itemId: string) => void;
  onUndo: () => void;
  onResetDeck: () => void;
}

type CategoryFilter = 'all' | ItemCategory;

export const DeckView: React.FC<DeckViewProps> = ({
  decisions,
  canUndo,
  currency,
  usdRate,
  valuationMode,
  onAdd,
  onSkip,
  onUndo,
  onResetDeck,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [selectedLevel, setSelectedLevel] = useState(1);

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return CATALOG_ITEMS;
    return CATALOG_ITEMS.filter((i) => i.category === filter);
  }, [filter]);

  const queue = useMemo(
    () => filteredCatalog.filter((item) => !decisions[item.id]),
    [filteredCatalog, decisions]
  );

  const reviewedCount = filteredCatalog.length - queue.length;
  const topCard = queue[0];

  const handleCommit = (action: 'added' | 'skipped', item: CatalogItem) => {
    if (action === 'added') {
      onAdd(item.id, item.maxLevel ? selectedLevel : 1);
    } else {
      onSkip(item.id);
    }
    setSelectedLevel(1);
  };

  return (
    <div className="px-4 pt-3 pb-28 flex flex-col min-h-[calc(100vh-120px)]">
      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
        <button
          onClick={() => {
            setFilter('all');
            setSelectedLevel(1);
          }}
          className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] transition-all cursor-pointer border ${
            filter === 'all'
              ? 'bg-[#7DD3FC]/12 text-[#7DD3FC] border-[#7DD3FC]/35'
              : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200'
          }`}
        >
          ALL · {CATALOG_ITEMS.length}
        </button>
        {CATEGORY_ORDER.map((cat) => {
          const count = CATALOG_ITEMS.filter((i) => i.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => {
                setFilter(cat);
                setSelectedLevel(1);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] transition-all cursor-pointer border ${
                filter === cat
                  ? 'bg-[#7DD3FC]/12 text-[#7DD3FC] border-[#7DD3FC]/35'
                  : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200'
              }`}
            >
              {CATEGORY_META[cat].short} · {count}
            </button>
          );
        })}
      </div>

      {/* Header & Progress Ticks */}
      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
            SWIPE DECK
          </p>
          <h1 className="text-xl font-semibold tracking-tight-luxury text-slate-100 mt-0.5">
            {topCard ? CATEGORY_META[topCard.category].label : 'Deck Complete'}
          </h1>
        </div>
        <div className="text-right font-mono tabular-nums">
          <span className="text-xs text-[#7DD3FC]">{reviewedCount}</span>
          <span className="text-xs text-slate-600"> / {filteredCatalog.length}</span>
        </div>
      </div>

      {/* Minimal hairline progress ticks */}
      <div className="mt-2.5 flex gap-[3px] items-center">
        {Array.from({ length: Math.min(24, filteredCatalog.length) }).map((_, i) => {
          const threshold =
            (i + 1) * (filteredCatalog.length / Math.min(24, filteredCatalog.length));
          const active = reviewedCount >= threshold - 0.01;
          return (
            <div
              key={i}
              className={`h-[2px] flex-1 rounded-full transition-colors duration-300 ${
                active ? 'bg-[#7DD3FC]' : 'bg-white/[0.09]'
              }`}
            />
          );
        })}
      </div>

      {/* 3D Stacked Playing Card Area */}
      <div className="relative h-[452px] mt-3.5 flex items-start justify-center pt-1">
        <AnimatePresence mode="popLayout">
          {queue.length > 0 ? (
            queue
              .slice(0, 3)
              .reverse()
              .map((item, reverseIdx, arr) => {
                const depth = arr.length - 1 - reverseIdx;
                const isTop = depth === 0;
                return (
                  <SwipePlayingCard
                    key={item.id}
                    item={item}
                    depth={depth}
                    isTop={isTop}
                    selectedLevel={isTop ? selectedLevel : 1}
                    onSelectLevel={setSelectedLevel}
                    currency={currency}
                    usdRate={usdRate}
                    valuationMode={valuationMode}
                    onCommit={(action) => handleCommit(action, item)}
                  />
                );
              })
          ) : (
            <motion.div
              key="empty-deck"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-[348px] rounded-[28px] glass-surface-elevated p-7 text-center"
            >
              <div className="w-12 h-12 mx-auto rounded-2xl border border-[#7DD3FC]/25 bg-[#7DD3FC]/10 flex items-center justify-center text-[#7DD3FC]">
                <IconCheck size={22} />
              </div>
              <h2 className="mt-4 text-lg font-semibold tracking-tight-luxury text-slate-100">
                All Cards Reviewed
              </h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Every item in {filter === 'all' ? 'the full catalog' : CATEGORY_META[filter].label} has been sorted. Review your inventory in Vault or generate your titanium Card.
              </p>
              <button
                onClick={onResetDeck}
                className="mt-5 w-full py-2.5 px-4 rounded-xl border border-[#7DD3FC]/35 bg-[#7DD3FC]/10 text-[#7DD3FC] text-xs font-mono uppercase tracking-[0.14em] hover:bg-[#7DD3FC]/15 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <IconRefresh size={14} />
                Re-Deal Deck
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Controls Bar */}
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          id="deck-skip-btn"
          disabled={!topCard}
          onClick={() => topCard && handleCommit('skipped', topCard)}
          aria-label="Skip item"
          className="w-14 h-14 rounded-full glass-surface flex items-center justify-center text-slate-400 hover:text-slate-100 hover:border-white/20 disabled:opacity-35 transition-all active:scale-95 cursor-pointer"
        >
          <IconX size={20} strokeWidth={1.6} />
        </button>

        <button
          id="deck-undo-btn"
          disabled={!canUndo}
          onClick={onUndo}
          aria-label="Undo last swipe"
          className="w-11 h-11 rounded-full glass-surface flex items-center justify-center text-slate-400 hover:text-[#7DD3FC] hover:border-[#7DD3FC]/30 disabled:opacity-30 transition-all active:scale-95 cursor-pointer"
        >
          <IconUndo size={16} strokeWidth={1.5} />
        </button>

        <button
          id="deck-add-btn"
          disabled={!topCard}
          onClick={() => topCard && handleCommit('added', topCard)}
          aria-label="Add item to vault"
          className="w-14 h-14 rounded-full flex items-center justify-center text-[#050507] bg-[#7DD3FC] hover:bg-[#93DCFD] disabled:opacity-35 transition-all active:scale-95 cursor-pointer shadow-[0_0_24px_-4px_rgba(125,211,252,0.55)]"
        >
          <IconPlus size={22} strokeWidth={2} />
        </button>
      </div>

      {/* Subtle swipe legend */}
      <div className="mt-3 flex items-center justify-center gap-6 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500">
        <span>Swipe Left · Skip</span>
        <span className="w-1 h-1 rounded-full bg-white/15" />
        <span>Swipe Right · +1</span>
      </div>
    </div>
  );
};

interface SwipePlayingCardProps {
  item: CatalogItem;
  depth: number;
  isTop: boolean;
  selectedLevel: number;
  onSelectLevel: (lv: number) => void;
  currency: CurrencyCode;
  usdRate: number;
  valuationMode: 'market' | 'spend';
  onCommit: (action: 'added' | 'skipped') => void;
}

const SwipePlayingCard: React.FC<SwipePlayingCardProps> = ({
  item,
  depth,
  isTop,
  selectedLevel,
  onSelectLevel,
  currency,
  usdRate,
  valuationMode,
  onCommit,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const addOpacity = useTransform(x, [24, 110], [0, 1]);
  const skipOpacity = useTransform(x, [-110, -24], [1, 0]);
  const [exiting, setExiting] = useState<'left' | 'right' | null>(null);

  const valuation = calculateEntryValuation(item, 1, item.maxLevel ? selectedLevel : 1);
  const displayValueInr =
    valuationMode === 'market' ? valuation.marketInr : Math.round(valuation.spendUc * 1.15);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number }; velocity: { x: number } }
  ) => {
    if (!isTop || exiting) return;
    const threshold = 95;
    const flingRight = info.offset.x > threshold || info.velocity.x > 520;
    const flingLeft = info.offset.x < -threshold || info.velocity.x < -520;

    if (flingRight) {
      setExiting('right');
      animate(x, 420, { duration: 0.24, ease: [0.32, 0.72, 0, 1] });
      setTimeout(() => onCommit('added'), 190);
    } else if (flingLeft) {
      setExiting('left');
      animate(x, -420, { duration: 0.24, ease: [0.32, 0.72, 0, 1] });
      setTimeout(() => onCommit('skipped'), 190);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 460, damping: 32 });
      animate(y, 0, { type: 'spring', stiffness: 460, damping: 32 });
    }
  };

  return (
    <motion.div
      style={
        isTop
          ? { x, y, rotate, zIndex: 30 - depth }
          : { zIndex: 30 - depth }
      }
      initial={{ scale: 0.92, opacity: 0, y: 24 }}
      animate={{
        scale: 1 - depth * 0.048,
        y: depth * 12,
        opacity: depth === 0 ? 1 : depth === 1 ? 0.65 : 0.32,
      }}
      exit={{
        opacity: 0,
        scale: 0.92,
        transition: { duration: 0.16 },
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      drag={isTop && !exiting}
      dragElastic={0.85}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      className={`absolute w-full max-w-[356px] rounded-[28px] glass-surface-elevated titanium-grain overflow-hidden select-none ${
        isTop ? 'cursor-grab active:cursor-grabbing touch-none' : 'pointer-events-none'
      }`}
    >
      {/* Top specular rim */}
      <div
        className="h-[1px] w-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(125,211,252,0.45) 50%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Swipe decision overlays */}
      {isTop && (
        <>
          <motion.div
            style={{ opacity: addOpacity }}
            className="pointer-events-none absolute top-5 left-5 z-20 px-3 py-1 rounded-full border border-[#7DD3FC]/70 bg-[#050507]/80 text-[#7DD3FC] text-[10px] font-mono uppercase tracking-[0.18em]"
          >
            ADD +1
          </motion.div>
          <motion.div
            style={{ opacity: skipOpacity }}
            className="pointer-events-none absolute top-5 right-5 z-20 px-3 py-1 rounded-full border border-white/25 bg-[#050507]/80 text-slate-300 text-[10px] font-mono uppercase tracking-[0.18em]"
          >
            SKIP
          </motion.div>
        </>
      )}

      <div className="p-4.5 flex flex-col justify-between h-[420px]">
        {/* Card header row */}
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-block text-[9px] font-mono uppercase tracking-[0.18em] px-2 py-0.5 rounded-full border border-white/[0.12] text-slate-300 bg-white/[0.03]">
              {item.rarity}
            </span>
            <p className="text-[10px] font-mono text-slate-500 mt-1.5 tracking-[0.14em]">
              {item.code} · {item.origin}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500">
              DEMAND
            </p>
            <p className="text-xs font-mono text-[#7DD3FC] mt-0.5">
              {item.liquidity}%
            </p>
          </div>
        </div>

        {/* Centerpiece Vector Icon Frame */}
        <div className="my-2.5 relative flex items-center justify-center py-5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-white/[0.03] to-transparent overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(125,211,252,0.09),transparent_68%)]" />
          <ItemMotifIcon
            motif={item.motif}
            size={54}
            className="relative z-10 text-slate-100 drop-shadow-[0_0_24px_rgba(125,211,252,0.22)]"
          />
          <span className="absolute bottom-2 right-3 text-[9px] font-mono text-slate-500 tracking-[0.16em]">
            {CATEGORY_META[item.category].short}
          </span>
        </div>

        {/* Title & Valuation */}
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight-luxury text-slate-50 leading-tight">
            {item.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{item.subtitle}</p>
          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed line-clamp-2">
            {item.note}
          </p>

          {/* Optional Upgrade Level Selector (Gun Labs Lv 1-7 / X-Suits 1-6) */}
          {item.maxLevel && item.maxLevel > 1 && (
            <div className="mt-3.5" onPointerDown={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500">
                  {item.levelLabel === 'STAR' ? 'Evolution Tier' : 'Upgrade Level'}
                </span>
                <span className="text-[10px] font-mono text-[#7DD3FC]">
                  {item.levelLabel} {selectedLevel} / {item.maxLevel}
                </span>
              </div>
              <div className="flex gap-1">
                {Array.from({ length: item.maxLevel }).map((_, i) => {
                  const lv = i + 1;
                  const active = selectedLevel === lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => onSelectLevel(lv)}
                      className={`flex-1 py-1 rounded-lg text-[10px] font-mono transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#7DD3FC]/15 text-[#7DD3FC] border-[#7DD3FC]/45'
                          : 'bg-white/[0.03] text-slate-400 border-white/[0.07] hover:text-slate-200'
                      }`}
                    >
                      {lv}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Valuation Footer */}
          <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-end justify-between">
            <div>
              <p className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500">
                {valuationMode === 'market' ? 'Est. Resale Value' : 'Est. UC Spend'}
              </p>
              <p className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                {formatMoney(displayValueInr, currency, usdRate)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500">
                UC Basis
              </p>
              <p className="text-xs font-mono text-slate-300 tabular-nums mt-0.5">
                {item.baseUc > 0 ? formatUc(valuation.spendUc) : 'LEGACY'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
