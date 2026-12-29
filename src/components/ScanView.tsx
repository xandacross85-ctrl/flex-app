import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { AccountProfile, CurrencyCode } from '../types';
import {
  CATALOG_BY_ID,
  CATALOG_ITEMS,
  PRESET_LOADOUTS,
  calculateEntryValuation,
} from '../data/catalog';
import { formatMoney } from '../utils/currency';
import {
  IconCheck,
  IconChevronRight,
  IconShield,
  IconSliders,
  IconUpload,
} from './Icons';

interface ScanViewProps {
  profile: AccountProfile;
  currency: CurrencyCode;
  usdRate: number;
  onMergeLoadout: (
    items: { itemId: string; quantity: number; level: number }[],
    profilePatch?: Partial<AccountProfile>,
    replace?: boolean
  ) => void;
  onUpdateProfile: (patch: Partial<AccountProfile>) => void;
  onNotify: (msg: string) => void;
}

const KEYWORD_ALIASES: Record<string, string[]> = {
  'm416-glacier': ['glacier m4', 'm4 glacier', 'm416 glacier', 'glacier'],
  'm416-fool': ['the fool', 'fool m4', 'm416 fool', 'fool'],
  'm416-lizard': ['lizard roar', 'lizard'],
  'akm-hellfire': ['hellfire', 'akm hellfire'],
  'akm-glacier': ['akm glacier'],
  'awm-field-commander': ['field commander', 'awm lab'],
  'ump45-glacier': ['ump glacier', 'ump45 glacier'],
  'm416-wanderer': ['wanderer'],
  'groza-ryomen': ['river styx', 'groza'],
  'scarl-drop-bass': ['drop the bass', 'scar-l'],
  'pharaoh-xsuit': ['pharaoh', 'golden pharaoh'],
  'blood-raven-xsuit': ['blood raven', 'raven x-suit', 'raven'],
  'poseidon-xsuit': ['poseidon'],
  'silvanus-xsuit': ['silvanus'],
  'avalanche-xsuit': ['avalanche'],
  'marmoris-xsuit': ['marmoris'],
  'yellow-mummy': ['yellow mummy', 'mummy'],
  'white-mummy': ['white mummy'],
  'infernal-fiend': ['gilt', 'ultimate gilt'],
  'bape-hoodie': ['bape'],
  'glacier-set': ['glacier set'],
  'bugatti-bolide': ['bugatti', 'la voiture'],
  'koenigsegg-jesko': ['koenigsegg', 'jesko'],
  'lamborghini-centenario': ['lamborghini', 'lambo', 'centenario'],
  'dodge-challenger': ['dodge', 'challenger'],
  'tesla-cybertruck': ['tesla', 'cybertruck', 'roadster'],
  'glacier-helmet': ['glacier helmet'],
  'lion-companion': ['lion', 'companion', 'falcon'],
  'pharaoh-backpack': ['pharaoh backpack', 'raven backpack'],
  'conqueror-frame': ['conqueror'],
  'og-s2-account': ['season 2', 's2', 'og account'],
  'mythic-fashion-title': ['mythic fashion'],
};

function parseInventoryText(raw: string): { itemId: string; quantity: number; level: number }[] {
  if (!raw.trim()) return [];
  const lower = raw.toLowerCase();
  const found: { itemId: string; quantity: number; level: number }[] = [];

  for (const [itemId, aliases] of Object.entries(KEYWORD_ALIASES)) {
    const matchedAlias = aliases.find((alias) => lower.includes(alias));
    if (!matchedAlias) continue;

    // Prevent generic "glacier" from matching if only "akm glacier" or "ump glacier" appears
    if (
      itemId === 'm416-glacier' &&
      !lower.includes('m4') &&
      (lower.includes('akm glacier') ||
        lower.includes('ump glacier') ||
        lower.includes('glacier helmet') ||
        lower.includes('glacier set'))
    ) {
      continue;
    }

    const item = CATALOG_BY_ID[itemId];
    let level = 1;
    if (item?.maxLevel) {
      const idx = lower.indexOf(matchedAlias);
      const snippet = lower.slice(idx, idx + matchedAlias.length + 18);
      const lvMatch = snippet.match(/(?:lv\.?|level|star|\s)([1-7])\b/);
      if (lvMatch) {
        level = Math.max(1, Math.min(item.maxLevel, Number(lvMatch[1])));
      }
    }

    found.push({ itemId, quantity: 1, level });
  }

  return found;
}

export const ScanView: React.FC<ScanViewProps> = ({
  profile,
  currency,
  usdRate,
  onMergeLoadout,
  onUpdateProfile,
  onNotify,
}) => {
  const [textInput, setTextInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const parsedItems = useMemo(() => parseInventoryText(textInput), [textInput]);

  const parsedTotalInr = useMemo(
    () =>
      parsedItems.reduce((sum, entry) => {
        const item = CATALOG_BY_ID[entry.itemId];
        return sum + calculateEntryValuation(item, entry.quantity, entry.level).marketInr;
      }, 0),
    [parsedItems]
  );

  const handleFile = (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPreviewName(file.name);
    onNotify('Screenshot staged locally (never uploaded)');
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-4">
      {/* Header */}
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
          OFFLINE APPRAISAL LAB
        </p>
        <h1 className="text-xl font-semibold tracking-tight-luxury text-slate-100 mt-0.5">
          Scan &amp; Quick Import
        </h1>
      </div>

      {/* Zero-upload Screenshot Dropzone */}
      <div className="rounded-2xl glass-surface p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <IconShield size={14} className="text-[#7DD3FC]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate-300">
              Local Reference Frame
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-500">ZERO UPLOAD</span>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {previewUrl ? (
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/40">
              <img
                src={previewUrl}
                alt="Local inventory reference"
                className="w-full h-36 object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050507]/85 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-200 truncate">
                  {previewName}
                </span>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-[10px] font-mono text-[#7DD3FC] uppercase tracking-[0.12em] cursor-pointer"
                >
                  Replace
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Reference stays pinned in memory for manual cross-checking while typing items below.
            </p>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full py-5 rounded-xl border border-dashed border-white/[0.14] hover:border-[#7DD3FC]/40 bg-white/[0.02] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-slate-300">
              <IconUpload size={15} />
            </div>
            <div className="text-center">
              <p className="text-xs font-medium text-slate-200">
                Load Lobby / Armory Screenshot
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Processed locally in browser memory only
              </p>
            </div>
          </button>
        )}
      </div>

      {/* Quick Text Inventory Parser */}
      <div className="rounded-2xl glass-surface p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-300">
            Smart Text Parser
          </p>
          <span className="text-[9px] font-mono text-slate-500">
            {CATALOG_ITEMS.length} SKUs INDEXED
          </span>
        </div>

        <textarea
          rows={3}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Paste inventory text, e.g. M416 Glacier Lv 7, Pharaoh 6, Blood Raven 4, Bugatti, Yellow Mummy, Conqueror"
          className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.09] text-xs font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-[#7DD3FC]/45 resize-none leading-relaxed"
        />

        {parsedItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2.5 pt-1"
          >
            <div className="flex flex-wrap gap-1.5">
              {parsedItems.map((p) => {
                const item = CATALOG_BY_ID[p.itemId];
                return (
                  <span
                    key={p.itemId}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#7DD3FC]/10 border border-[#7DD3FC]/30 text-[10px] font-mono text-[#BAE6FD]"
                  >
                    <IconCheck size={10} />
                    {item?.name}
                    {item?.maxLevel ? ` · ${item.levelLabel} ${p.level}` : ''}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <div>
                <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-slate-500">
                  Detected Batch
                </p>
                <p className="text-sm font-mono font-semibold text-slate-100 tabular-nums">
                  {formatMoney(parsedTotalInr, currency, usdRate)}
                </p>
              </div>
              <button
                onClick={() => {
                  onMergeLoadout(parsedItems);
                  setTextInput('');
                  onNotify(`Merged ${parsedItems.length} items into Vault`);
                }}
                className="px-4 py-2 rounded-xl bg-[#7DD3FC] text-[#050507] text-[11px] font-mono font-semibold uppercase tracking-[0.14em] hover:bg-[#93DCFD] transition-colors cursor-pointer"
              >
                Merge ({parsedItems.length})
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Benchmark Loadout Presets */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">
            Benchmark Presets
          </p>
          <span className="text-[9px] font-mono text-slate-600">TAP TO APPLY</span>
        </div>

        {PRESET_LOADOUTS.map((preset) => {
          const estInr = preset.items.reduce((sum, entry) => {
            const item = CATALOG_BY_ID[entry.itemId];
            return sum + calculateEntryValuation(item, entry.quantity, entry.level).marketInr;
          }, 0);

          return (
            <button
              key={preset.id}
              onClick={() => {
                onMergeLoadout(preset.items, preset.profilePatch, true);
                onNotify(`Loaded ${preset.name} preset`);
              }}
              className="w-full text-left rounded-2xl glass-surface p-3.5 hover:border-[#7DD3FC]/35 transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-100">
                      {preset.name}
                    </span>
                    <span className="text-[8px] font-mono uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-white/[0.05] text-[#7DD3FC] border border-white/[0.08]">
                      {preset.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                    {preset.summary}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-mono font-semibold text-slate-200 tabular-nums">
                    {formatMoney(estInr, currency, usdRate, true)}
                  </span>
                  <IconChevronRight
                    size={14}
                    className="text-slate-600 group-hover:text-[#7DD3FC] transition-colors"
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Account Stats Calibration */}
      <div className="rounded-2xl glass-surface p-4 space-y-3">
        <div className="flex items-center gap-2">
          <IconSliders size={14} className="text-slate-400" />
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-300">
            Account Stats Calibration
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[9px] font-mono uppercase tracking-[0.12em] text-slate-500 mb-1">
              Mythic Fashion
            </label>
            <input
              type="number"
              min={0}
              max={600}
              value={profile.mythicFashionCount}
              onChange={(e) =>
                onUpdateProfile({
                  mythicFashionCount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/45"
            />
          </div>
          <div>
            <label className="block text-[9px] font-mono uppercase tracking-[0.12em] text-slate-500 mb-1">
              Achievements
            </label>
            <input
              type="number"
              min={0}
              max={15000}
              step={100}
              value={profile.achievementPoints}
              onChange={(e) =>
                onUpdateProfile({
                  achievementPoints: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/45"
            />
          </div>
          <div>
            <label className="block text-[9px] font-mono uppercase tracking-[0.12em] text-slate-500 mb-1">
              Conqueror Frames
            </label>
            <input
              type="number"
              min={0}
              max={40}
              value={profile.conquerorFrames}
              onChange={(e) =>
                onUpdateProfile({
                  conquerorFrames: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/45"
            />
          </div>
          <div>
            <label className="block text-[9px] font-mono uppercase tracking-[0.12em] text-slate-500 mb-1">
              Maxed RPs
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={profile.royalPassesMaxed}
              onChange={(e) =>
                onUpdateProfile({
                  royalPassesMaxed: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/45"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
