import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type {
  AccountProfile,
  CardFinish,
  CatalogItem,
  FlexSettings,
  VaultEntry,
} from '../types';
import {
  formatCompactUc,
  formatMoney,
  getValuationTier,
} from '../utils/currency';
import {
  FlexCrystalMark,
  IconCheck,
  IconCopy,
  IconDownload,
} from './Icons';

interface TopItemEntry {
  entry: VaultEntry;
  item: CatalogItem | undefined;
  marketInr: number;
}

interface CardViewProps {
  profile: AccountProfile;
  settings: FlexSettings;
  totalValueInr: number;
  totalUc: number;
  uniqueCount: number;
  topItems: TopItemEntry[];
  onUpdateSettings: (patch: Partial<FlexSettings>) => void;
  onNotify: (msg: string) => void;
}

const FINISH_STYLES: Record<
  CardFinish,
  { label: string; bg: string; border: string; accent: string }
> = {
  obsidian: {
    label: 'Obsidian',
    bg: 'linear-gradient(145deg, #16181F 0%, #090A0D 52%, #050507 100%)',
    border: 'rgba(255, 255, 255, 0.14)',
    accent: '#7DD3FC',
  },
  glacier: {
    label: 'Glacier Slate',
    bg: 'linear-gradient(145deg, #13212E 0%, #0A1118 52%, #06090E 100%)',
    border: 'rgba(125, 211, 252, 0.28)',
    accent: '#BAE6FD',
  },
  graphite: {
    label: 'Titanium',
    bg: 'linear-gradient(145deg, #272A31 0%, #15171C 52%, #0C0D11 100%)',
    border: 'rgba(226, 232, 240, 0.2)',
    accent: '#CBD5E1',
  },
};

export const CardView: React.FC<CardViewProps> = ({
  profile,
  settings,
  totalValueInr,
  totalUc,
  uniqueCount,
  topItems,
  onUpdateSettings,
  onNotify,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springX = useSpring(mouseX, { stiffness: 220, damping: 26 });
  const springY = useSpring(mouseY, { stiffness: 220, damping: 26 });

  const rotateX = useTransform(springY, [0, 1], [7, -7]);
  const rotateY = useTransform(springX, [0, 1], [-8, 8]);
  const glareBg = useTransform(
    [springX, springY],
    ([lx, ly]: number[]) =>
      `radial-gradient(circle at ${(lx * 100).toFixed(1)}% ${(ly * 100).toFixed(
        1
      )}%, rgba(255,255,255,0.16) 0%, rgba(125,211,252,0.06) 28%, rgba(255,255,255,0) 65%)`
  );

  const tierInfo = getValuationTier(totalValueInr);
  const finish = FINISH_STYLES[settings.cardFinish];

  const maskedUid =
    settings.showUidOnCard || !profile.uid
      ? profile.uid || '0000000000'
      : `${profile.uid.slice(0, 3)}••••${profile.uid.slice(-2)}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleCopySummary = async () => {
    const summary = [
      `FLEX // ${settings.gameMode} ID VALUATION`,
      `IGN: ${profile.ign} | UID: ${maskedUid}`,
      `Tier: ${tierInfo.tier} (${tierInfo.percentile})`,
      `Est. Value: ${formatMoney(totalValueInr, settings.currency, settings.usdRate)}`,
      `UC Basis: ${formatCompactUc(totalUc)}`,
      `Vault Assets: ${uniqueCount}`,
      topItems.length > 0
        ? `Top Flex: ${topItems
            .slice(0, 3)
            .map((t) => t.item?.name ?? t.entry.customName ?? 'Custom')
            .join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      onNotify('Valuation summary copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Clipboard unavailable in this browser');
    }
  };

  const handleExportPng = () => {
    setExporting(true);
    try {
      const canvas = document.createElement('canvas');
      const w = 1080;
      const h = 1350;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background matte obsidian
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, w, h);

      const radial = ctx.createRadialGradient(w * 0.5, h * 0.08, 40, w * 0.5, h * 0.25, 760);
      radial.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
      radial.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);

      // Card body
      const pad = 80;
      const cw = w - pad * 2;
      const ch = h - pad * 2;
      roundRect(ctx, pad, pad, cw, ch, 56);

      const cardGrad = ctx.createLinearGradient(pad, pad, w - pad, h - pad);
      if (settings.cardFinish === 'glacier') {
        cardGrad.addColorStop(0, '#13212E');
        cardGrad.addColorStop(0.5, '#0A1118');
        cardGrad.addColorStop(1, '#06090E');
      } else if (settings.cardFinish === 'graphite') {
        cardGrad.addColorStop(0, '#272A31');
        cardGrad.addColorStop(0.5, '#15171C');
        cardGrad.addColorStop(1, '#0C0D11');
      } else {
        cardGrad.addColorStop(0, '#171921');
        cardGrad.addColorStop(0.55, '#0A0B0F');
        cardGrad.addColorStop(1, '#050507');
      }
      ctx.fillStyle = cardGrad;
      ctx.fill();

      ctx.strokeStyle = finish.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Top glacial highlight line
      const rim = ctx.createLinearGradient(pad + 120, pad, w - pad - 120, pad);
      rim.addColorStop(0, 'rgba(125,211,252,0)');
      rim.addColorStop(0.5, 'rgba(125,211,252,0.55)');
      rim.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pad + 120, pad + 1);
      ctx.lineTo(w - pad - 120, pad + 1);
      ctx.stroke();

      // Header wordmark
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 40px Inter, system-ui, sans-serif';
      ctx.fillText('FLEX', pad + 72, pad + 106);

      ctx.fillStyle = '#64748B';
      ctx.font = '500 22px "JetBrains Mono", monospace';
      ctx.fillText(`${settings.gameMode}  ·  ${profile.server}`, pad + 72, pad + 144);

      // Tier pill top right
      ctx.textAlign = 'right';
      ctx.fillStyle = '#7DD3FC';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText(tierInfo.code, w - pad - 72, pad + 104);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText(tierInfo.percentile, w - pad - 72, pad + 138);
      ctx.textAlign = 'left';

      // Hairline divider
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad + 72, pad + 190);
      ctx.lineTo(w - pad - 72, pad + 190);
      ctx.stroke();

      // Main Valuation
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 22px "JetBrains Mono", monospace';
      ctx.fillText(
        settings.valuationMode === 'market' ? 'ESTIMATED ID VALUE' : 'ESTIMATED UC SPEND',
        pad + 72,
        pad + 290
      );

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 96px "JetBrains Mono", monospace';
      ctx.fillText(
        formatMoney(totalValueInr, settings.currency, settings.usdRate),
        pad + 72,
        pad + 402
      );

      ctx.fillStyle = '#7DD3FC';
      ctx.font = '500 26px "JetBrains Mono", monospace';
      ctx.fillText(tierInfo.tier, pad + 72, pad + 458);

      // Stats strip
      const statY = pad + 560;
      const stats = [
        { label: 'UC BASIS', value: formatCompactUc(totalUc).replace(' UC', '') },
        { label: 'ASSETS', value: String(uniqueCount) },
        { label: 'MYTHIC', value: String(profile.mythicFashionCount) },
        { label: 'ORIGIN', value: String(profile.accountYear) },
      ];
      stats.forEach((s, i) => {
        const sx = pad + 72 + i * 198;
        ctx.fillStyle = '#64748B';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(s.label, sx, statY);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 34px "JetBrains Mono", monospace';
        ctx.fillText(s.value, sx, statY + 46);
      });

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(pad + 72, pad + 670);
      ctx.lineTo(w - pad - 72, pad + 670);
      ctx.stroke();

      // Top Flex Assets
      ctx.fillStyle = '#64748B';
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText('SIGNATURE ASSETS', pad + 72, pad + 724);

      topItems.slice(0, 4).forEach((t, idx) => {
        const rowY = pad + 786 + idx * 72;
        const name = t.item?.name ?? t.entry.customName ?? 'Custom Item';
        const lvTag = t.item?.maxLevel ? `  [${t.item.levelLabel} ${t.entry.level}]` : '';
        ctx.fillStyle = '#F1F5F9';
        ctx.font = '500 28px Inter, system-ui, sans-serif';
        ctx.fillText(`${name}${lvTag}`, pad + 72, rowY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 24px "JetBrains Mono", monospace';
        ctx.fillText(
          formatMoney(t.marketInr, settings.currency, settings.usdRate, true),
          w - pad - 72,
          rowY
        );
        ctx.textAlign = 'left';
      });

      // Footer identity
      const footY = h - pad - 88;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(pad + 72, footY - 48);
      ctx.lineTo(w - pad - 72, footY - 48);
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 32px "JetBrains Mono", monospace';
      ctx.fillText(profile.ign || 'OPERATOR', pad + 72, footY + 4);

      ctx.fillStyle = '#64748B';
      ctx.font = '500 22px "JetBrains Mono", monospace';
      ctx.fillText(`UID  ${maskedUid}`, pad + 72, footY + 40);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#475569';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText('VERIFIED OFFLINE APPRAISAL', w - pad - 72, footY + 24);
      ctx.textAlign = 'left';

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `FLEX-${(profile.ign || 'ID').replace(/[^A-Z0-9_-]/gi, '')}.png`;
      link.href = dataUrl;
      link.click();
      onNotify('Titanium card exported as PNG');
    } finally {
      setTimeout(() => setExporting(false), 300);
    }
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
            SHAREABLE DOSSIER
          </p>
          <h1 className="text-xl font-semibold tracking-tight-luxury text-slate-100 mt-0.5">
            Titanium Card
          </h1>
        </div>
        <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#7DD3FC]">
          {tierInfo.code}
        </span>
      </div>

      {/* 3D Tiltable Apple Card Titanium × Porsche Design Card */}
      <div style={{ perspective: 1100 }} className="pt-1">
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            background: finish.bg,
            border: `1px solid ${finish.border}`,
            boxShadow:
              '0 30px 64px -22px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255,255,255,0.16)',
          }}
          className="relative rounded-[28px] overflow-hidden titanium-grain p-5 select-none"
        >
          {/* Interactive specular glare layer */}
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* Top glacial hairline highlight */}
          <div
            className="absolute inset-x-10 top-0 h-[1px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(125,211,252,0) 0%, rgba(125,211,252,0.55) 50%, rgba(125,211,252,0) 100%)',
            }}
          />

          <div className="relative z-20 space-y-5">
            {/* Header row */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <FlexCrystalMark size={18} className="text-slate-100" />
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.22em] text-slate-100 leading-none">
                    FLEX
                  </p>
                  <p className="text-[8px] font-mono uppercase tracking-[0.16em] text-slate-500 mt-1">
                    {settings.gameMode} · {profile.server}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p
                  className="text-[10px] font-mono font-semibold tracking-[0.16em]"
                  style={{ color: finish.accent }}
                >
                  {tierInfo.code}
                </p>
                <p className="text-[8px] font-mono uppercase tracking-[0.14em] text-slate-400 mt-0.5">
                  {tierInfo.percentile}
                </p>
              </div>
            </div>

            {/* Hero Value */}
            <div className="pt-2 pb-1">
              <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-400">
                {settings.valuationMode === 'market'
                  ? 'Estimated ID Value'
                  : 'Estimated UC Spend'}
              </p>
              <p className="text-[34px] font-mono font-semibold text-slate-50 tabular-nums tracking-tight leading-none mt-2">
                {formatMoney(totalValueInr, settings.currency, settings.usdRate)}
              </p>
              <p
                className="text-[10px] font-mono uppercase tracking-[0.18em] mt-2"
                style={{ color: finish.accent }}
              >
                {tierInfo.tier}
              </p>
            </div>

            {/* Compact Telemetry Grid */}
            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/[0.08]">
              <div>
                <p className="text-[8px] font-mono uppercase tracking-[0.12em] text-slate-500">
                  UC Basis
                </p>
                <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                  {formatCompactUc(totalUc).replace(' UC', '')}
                </p>
              </div>
              <div>
                <p className="text-[8px] font-mono uppercase tracking-[0.12em] text-slate-500">
                  Assets
                </p>
                <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                  {uniqueCount}
                </p>
              </div>
              <div>
                <p className="text-[8px] font-mono uppercase tracking-[0.12em] text-slate-500">
                  Mythic
                </p>
                <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                  {profile.mythicFashionCount}
                </p>
              </div>
              <div>
                <p className="text-[8px] font-mono uppercase tracking-[0.12em] text-slate-500">
                  Origin
                </p>
                <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                  {profile.accountYear}
                </p>
              </div>
            </div>

            {/* Signature Assets */}
            {topItems.length > 0 && (
              <div className="pt-3 border-t border-white/[0.08] space-y-1.5">
                <p className="text-[8px] font-mono uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Signature Assets
                </p>
                {topItems.slice(0, 3).map((t) => {
                  const name = t.item?.name ?? t.entry.customName ?? 'Custom Asset';
                  const lvLabel = t.item?.maxLevel
                    ? `${t.item.levelLabel} ${t.entry.level}`
                    : t.item?.rarity ?? 'CUSTOM';
                  return (
                    <div
                      key={t.entry.itemId}
                      className="flex items-center justify-between text-[11px]"
                    >
                      <span className="text-slate-200 truncate pr-2">{name}</span>
                      <span className="font-mono text-[9px] text-slate-400 shrink-0 tabular-nums">
                        {lvLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Identity Footer */}
            <div className="pt-3 border-t border-white/[0.08] flex items-end justify-between">
              <div>
                <p className="text-xs font-mono font-semibold tracking-[0.08em] text-slate-100">
                  {profile.ign || 'OPERATOR'}
                </p>
                <p className="text-[9px] font-mono tracking-[0.14em] text-slate-500 mt-0.5">
                  UID {maskedUid}
                </p>
              </div>
              <p className="text-[8px] font-mono uppercase tracking-[0.16em] text-slate-500">
                LV.{profile.level} · OFFLINE CERT
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Finish Selector */}
      <div className="rounded-2xl glass-surface p-3 flex items-center justify-between gap-2">
        <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-slate-500 pl-1">
          Finish
        </span>
        <div className="flex gap-1.5">
          {(['obsidian', 'glacier', 'graphite'] as CardFinish[]).map((key) => (
            <button
              key={key}
              onClick={() => onUpdateSettings({ cardFinish: key })}
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono transition-colors cursor-pointer border ${
                settings.cardFinish === key
                  ? 'bg-[#7DD3FC]/15 text-[#7DD3FC] border-[#7DD3FC]/40'
                  : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200'
              }`}
            >
              {FINISH_STYLES[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Export Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          id="export-card-png-btn"
          onClick={handleExportPng}
          disabled={exporting}
          className="py-3 px-4 rounded-2xl bg-[#7DD3FC] text-[#050507] text-xs font-mono font-semibold uppercase tracking-[0.14em] hover:bg-[#93DCFD] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_-6px_rgba(125,211,252,0.5)] disabled:opacity-60"
        >
          <IconDownload size={14} strokeWidth={2} />
          {exporting ? 'Rendering' : 'Export PNG'}
        </button>

        <button
          id="copy-card-summary-btn"
          onClick={handleCopySummary}
          className="py-3 px-4 rounded-2xl glass-surface text-slate-100 text-xs font-mono uppercase tracking-[0.14em] hover:border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {copied ? (
            <>
              <IconCheck size={14} className="text-[#7DD3FC]" />
              Copied
            </>
          ) : (
            <>
              <IconCopy size={14} />
              Copy Text
            </>
          )}
        </button>
      </div>

      {/* Quick privacy toggle */}
      <button
        onClick={() =>
          onUpdateSettings({ showUidOnCard: !settings.showUidOnCard })
        }
        className="w-full py-2 text-center text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
      >
        {settings.showUidOnCard ? 'Hide Full UID on Export' : 'Show Full UID on Export'}
      </button>
    </div>
  );
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
