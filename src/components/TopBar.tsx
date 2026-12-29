import React from 'react';
import type { CurrencyCode, GameMode } from '../types';
import { FlexCrystalMark, IconSettings } from './Icons';
import { AnimatedNumber } from './AnimatedNumber';

interface TopBarProps {
  totalValueInr: number;
  currency: CurrencyCode;
  usdRate: number;
  gameMode: GameMode;
  valuationMode: 'market' | 'spend';
  onToggleCurrency: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  totalValueInr,
  currency,
  usdRate,
  gameMode,
  valuationMode,
  onToggleCurrency,
  onOpenSettings,
}) => {
  return (
    <header className="sticky top-0 z-30 px-4 pt-3 pb-2.5 bg-[#050507]/70 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="flex items-center justify-between gap-2">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/[0.04] border border-white/[0.09] text-slate-100 shrink-0">
            <FlexCrystalMark size={16} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[0.22em] text-slate-100">
              FLEX
            </span>
            <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-slate-500 mt-0.5">
              {gameMode} · {valuationMode === 'market' ? 'EST' : 'SPEND'}
            </span>
          </div>
        </div>

        {/* Right Cluster: Live Value Pill + Settings */}
        <div className="flex items-center gap-2">
          <button
            id="currency-toggle-pill"
            onClick={onToggleCurrency}
            title="Switch currency (INR / USD)"
            className="group flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] hover:border-[#7DD3FC]/35 transition-colors cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DD3FC] shadow-[0_0_8px_rgba(125,211,252,0.85)]" />
            <AnimatedNumber
              valueInr={totalValueInr}
              currency={currency}
              usdRate={usdRate}
              className="text-[12px] font-semibold text-slate-100 tracking-tight"
            />
            <span className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded-full bg-white/[0.06] text-slate-400 group-hover:text-[#7DD3FC] transition-colors">
              {currency}
            </span>
          </button>

          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.1] text-slate-400 hover:text-slate-100 hover:border-white/20 transition-colors cursor-pointer shrink-0"
          >
            <IconSettings size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};
