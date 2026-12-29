import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type {
  CurrencyCode,
  ItemCategory,
  RarityTier,
  VaultEntry,
  CatalogItem,
} from '../types';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/catalog';
import { formatCompactUc, formatMoney } from '../utils/currency';
import {
  IconMinus,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
  ItemMotifIcon,
} from './Icons';

interface ValuedEntry {
  entry: VaultEntry;
  item: CatalogItem | undefined;
  marketInr: number;
  spendUc: number;
  category: ItemCategory;
}

interface VaultViewProps {
  valuedEntries: ValuedEntry[];
  categoryTotals: Record<ItemCategory, number>;
  totalItemsInr: number;
  totalUc: number;
  currency: CurrencyCode;
  usdRate: number;
  onUpdateEntry: (itemId: string, patch: Partial<Pick<VaultEntry, 'quantity' | 'level'>>) => void;
  onRemoveEntry: (itemId: string) => void;
  onAddCustom: (payload: {
    name: string;
    category: ItemCategory;
    rarity: RarityTier;
    valueInr: number;
    uc: number;
  }) => void;
  onJumpToDeck: () => void;
}

export const VaultView: React.FC<VaultViewProps> = ({
  valuedEntries,
  categoryTotals,
  totalItemsInr,
  totalUc,
  currency,
  usdRate,
  onUpdateEntry,
  onRemoveEntry,
  onAddCustom,
  onJumpToDeck,
}) => {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<'all' | ItemCategory>('all');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return valuedEntries.filter((v) => {
      if (activeCat !== 'all' && v.category !== activeCat) return false;
      if (!q) return true;
      const name = (v.item?.name ?? v.entry.customName ?? '').toLowerCase();
      const rarity = (v.item?.rarity ?? v.entry.customRarity ?? '').toLowerCase();
      return name.includes(q) || rarity.includes(q);
    });
  }, [valuedEntries, query, activeCat]);

  const maxCategoryValue = Math.max(1, ...Object.values(categoryTotals));

  return (
    <div className="px-4 pt-3 pb-28">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
            INVENTORY LEDGER
          </p>
          <h1 className="text-xl font-semibold tracking-tight-luxury text-slate-100 mt-0.5">
            Vault Assets
          </h1>
        </div>
        <button
          id="vault-add-custom-btn"
          onClick={() => setShowCustomModal(true)}
          className="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-[#7DD3FC]/40 text-[10px] font-mono uppercase tracking-[0.14em] text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <IconPlus size={12} />
          Custom
        </button>
      </div>

      {/* Compact Summary Matrix */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-2xl glass-surface p-3">
          <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-slate-500">
            Assets
          </p>
          <p className="text-base font-mono font-semibold text-slate-100 tabular-nums mt-1">
            {valuedEntries.length}
          </p>
        </div>
        <div className="rounded-2xl glass-surface p-3">
          <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-slate-500">
            Vault Est.
          </p>
          <p className="text-base font-mono font-semibold text-[#7DD3FC] tabular-nums mt-1">
            {formatMoney(totalItemsInr, currency, usdRate, true)}
          </p>
        </div>
        <div className="rounded-2xl glass-surface p-3">
          <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-slate-500">
            UC Basis
          </p>
          <p className="text-base font-mono font-semibold text-slate-100 tabular-nums mt-1">
            {formatCompactUc(totalUc).replace(' UC', '')}
          </p>
        </div>
      </div>

      {/* Hairline Category Weight Distribution */}
      {totalItemsInr > 0 && (
        <div className="mt-3 rounded-2xl glass-surface p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500">
              Allocation
            </span>
            <span className="text-[9px] font-mono text-slate-400">
              {formatMoney(totalItemsInr, currency, usdRate)}
            </span>
          </div>
          <div className="space-y-2">
            {CATEGORY_ORDER.filter((c) => categoryTotals[c] > 0).map((cat) => {
              const pct = (categoryTotals[cat] / Math.max(1, totalItemsInr)) * 100;
              const barPct = (categoryTotals[cat] / maxCategoryValue) * 100;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-300 font-medium">
                      {CATEGORY_META[cat].label}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {pct.toFixed(0)}% · {formatMoney(categoryTotals[cat], currency, usdRate, true)}
                    </span>
                  </div>
                  <div className="h-[3px] w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(4, barPct)}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#7DD3FC]/55 to-[#7DD3FC]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Category Tabs */}
      <div className="mt-4 relative">
        <IconSearch
          size={14}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skins, X-Suits, vehicles..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.09] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#7DD3FC]/40 transition-colors"
        />
      </div>

      <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setActiveCat('all')}
          className={`shrink-0 px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
            activeCat === 'all'
              ? 'bg-[#7DD3FC]/12 text-[#7DD3FC] border-[#7DD3FC]/35'
              : 'bg-white/[0.03] text-slate-400 border-white/[0.08]'
          }`}
        >
          ALL
        </button>
        {CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
              activeCat === cat
                ? 'bg-[#7DD3FC]/12 text-[#7DD3FC] border-[#7DD3FC]/35'
                : 'bg-white/[0.03] text-slate-400 border-white/[0.08]'
            }`}
          >
            {CATEGORY_META[cat].short}
          </button>
        ))}
      </div>

      {/* Vault List */}
      <div className="mt-3 space-y-2.5">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.map(({ entry, item, marketInr, spendUc }) => {
              const name = item?.name ?? entry.customName ?? 'Custom Item';
              const rarity = item?.rarity ?? entry.customRarity ?? 'MYTHIC';
              const maxLevel = item?.maxLevel;

              return (
                <motion.div
                  layout
                  key={entry.itemId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl glass-surface p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-200 shrink-0">
                      <ItemMotifIcon motif={item?.motif ?? 'crystal'} size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-slate-100 truncate">
                            {name}
                          </p>
                          <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-slate-500 mt-0.5">
                            {rarity}
                            {spendUc > 0 ? ` · ${formatCompactUc(spendUc)}` : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[13px] font-mono font-semibold text-slate-100 tabular-nums">
                            {formatMoney(marketInr, currency, usdRate)}
                          </p>
                        </div>
                      </div>

                      {/* Controls Row */}
                      <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {/* Quantity stepper */}
                          <div className="flex items-center rounded-lg bg-white/[0.04] border border-white/[0.08]">
                            <button
                              onClick={() =>
                                onUpdateEntry(entry.itemId, { quantity: entry.quantity - 1 })
                              }
                              className="w-7 h-6 flex items-center justify-center text-slate-400 hover:text-slate-100 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <IconMinus size={11} />
                            </button>
                            <span className="w-6 text-center text-[10px] font-mono text-slate-200 tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              onClick={() =>
                                onUpdateEntry(entry.itemId, { quantity: entry.quantity + 1 })
                              }
                              className="w-7 h-6 flex items-center justify-center text-slate-400 hover:text-slate-100 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <IconPlus size={11} />
                            </button>
                          </div>

                          {/* Level stepper if upgradable */}
                          {maxLevel && maxLevel > 1 && (
                            <div className="flex items-center rounded-lg bg-[#7DD3FC]/[0.07] border border-[#7DD3FC]/25">
                              <button
                                onClick={() =>
                                  onUpdateEntry(entry.itemId, {
                                    level: Math.max(1, entry.level - 1),
                                  })
                                }
                                className="w-6 h-6 flex items-center justify-center text-[#7DD3FC]/80 hover:text-[#7DD3FC] cursor-pointer"
                                aria-label="Decrease level"
                              >
                                <IconMinus size={11} />
                              </button>
                              <span className="px-1.5 text-[10px] font-mono text-[#7DD3FC] tabular-nums">
                                {item?.levelLabel} {entry.level}
                              </span>
                              <button
                                onClick={() =>
                                  onUpdateEntry(entry.itemId, {
                                    level: Math.min(maxLevel, entry.level + 1),
                                  })
                                }
                                className="w-6 h-6 flex items-center justify-center text-[#7DD3FC]/80 hover:text-[#7DD3FC] cursor-pointer"
                                aria-label="Increase level"
                              >
                                <IconPlus size={11} />
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => onRemoveEntry(entry.itemId)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
                          aria-label={`Remove ${name}`}
                        >
                          <IconTrash size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="rounded-2xl glass-surface p-8 text-center">
              <p className="text-sm font-medium text-slate-200">
                {valuedEntries.length === 0 ? 'Vault is Empty' : 'No Matching Assets'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {valuedEntries.length === 0
                  ? 'Swipe through the Deck or import a preset in Scan.'
                  : 'Try another search term or category filter.'}
              </p>
              {valuedEntries.length === 0 && (
                <button
                  onClick={onJumpToDeck}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#7DD3FC]/12 border border-[#7DD3FC]/35 text-[#7DD3FC] text-xs font-mono uppercase tracking-[0.14em] cursor-pointer"
                >
                  Open Deck
                </button>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom Item Modal */}
      <CustomItemModal
        open={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        onAdd={onAddCustom}
      />
    </div>
  );
};

const CustomItemModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onAdd: VaultViewProps['onAddCustom'];
}> = ({ open, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('gunlab');
  const [rarity, setRarity] = useState<RarityTier>('MYTHIC');
  const [valueInr, setValueInr] = useState('4500');
  const [uc, setUc] = useState('8000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      category,
      rarity,
      valueInr: Math.max(0, Number(valueInr) || 0),
      uc: Math.max(0, Number(uc) || 0),
    });
    setName('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl glass-surface-elevated p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-slate-100">Add Custom Asset</h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-slate-400 cursor-pointer"
              >
                <IconX size={15} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                Item Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. M24 Pharaoh Might Lv.5"
                className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0E1015] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                >
                  {CATEGORY_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_META[c].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                  Rarity
                </label>
                <select
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value as RarityTier)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0E1015] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                >
                  {(['ULTIMATE', 'X-SUIT', 'MYTHIC', 'LEGENDARY', 'OG RARE'] as RarityTier[]).map(
                    (r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                  Est. Value (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={valueInr}
                  onChange={(e) => setValueInr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                  Est. UC Spend
                </label>
                <input
                  type="number"
                  min={0}
                  value={uc}
                  onChange={(e) => setUc(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#7DD3FC] text-[#050507] text-xs font-mono font-semibold uppercase tracking-[0.16em] hover:bg-[#93DCFD] transition-colors cursor-pointer"
            >
              Add to Vault
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
