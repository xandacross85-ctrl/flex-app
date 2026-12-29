import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AccountProfile, FlexSettings } from '../types';
import { IconX, IconShield, IconRefresh } from './Icons';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: FlexSettings;
  profile: AccountProfile;
  onUpdateSettings: (patch: Partial<FlexSettings>) => void;
  onUpdateProfile: (patch: Partial<AccountProfile>) => void;
  onResetAll: () => void;
  onClearVault: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  settings,
  profile,
  onUpdateSettings,
  onUpdateProfile,
  onResetAll,
  onClearVault,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="relative z-10 w-full max-w-[430px] max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl glass-surface-elevated p-5 pb-7"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#7DD3FC]">
                  SYSTEM
                </p>
                <h2 className="text-lg font-semibold tracking-tight-luxury text-slate-100">
                  Preferences &amp; ID Profile
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center border border-white/10 text-slate-400 hover:text-slate-100 hover:border-white/20 transition-colors cursor-pointer"
                aria-label="Close settings"
              >
                <IconX size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Currency & Game Mode */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-2">
                    Currency
                  </label>
                  <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                    {(['INR', 'USD'] as const).map((code) => (
                      <button
                        key={code}
                        onClick={() => onUpdateSettings({ currency: code })}
                        className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                          settings.currency === code
                            ? 'bg-[#7DD3FC]/15 text-[#7DD3FC] border border-[#7DD3FC]/30'
                            : 'text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-2">
                    Edition
                  </label>
                  <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                    {(['BGMI', 'PUBGM'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => onUpdateSettings({ gameMode: mode })}
                        className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                          settings.gameMode === mode
                            ? 'bg-[#7DD3FC]/15 text-[#7DD3FC] border border-[#7DD3FC]/30'
                            : 'text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Valuation Basis */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-2">
                  Valuation Basis
                </label>
                <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  {(
                    [
                      { id: 'market', label: 'Market Value' },
                      { id: 'spend', label: 'Est. UC Spend' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => onUpdateSettings({ valuationMode: opt.id })}
                      className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                        settings.valuationMode === opt.id
                          ? 'bg-white/10 text-slate-100 border border-white/15'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exchange rate & toggles */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-4 py-2 border-b border-white/[0.06]">
                  <div>
                    <p className="text-xs font-medium text-slate-200">USD / INR Rate</p>
                    <p className="text-[11px] text-slate-500">Offline conversion basis</p>
                  </div>
                  <input
                    type="number"
                    min={50}
                    max={140}
                    step={0.5}
                    value={settings.usdRate}
                    onChange={(e) =>
                      onUpdateSettings({
                        usdRate: Math.max(50, Math.min(140, Number(e.target.value) || 84)),
                      })
                    }
                    className="w-20 text-right px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 font-mono text-xs text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                  />
                </div>

                <label className="flex items-center justify-between py-2 border-b border-white/[0.06] cursor-pointer">
                  <div>
                    <p className="text-xs font-medium text-slate-200">Account Age Bonus</p>
                    <p className="text-[11px] text-slate-500">Weight founding year &amp; achievements</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.includeAccountAgeBonus}
                    onClick={() =>
                      onUpdateSettings({
                        includeAccountAgeBonus: !settings.includeAccountAgeBonus,
                      })
                    }
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      settings.includeAccountAgeBonus ? 'bg-[#7DD3FC]/80' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-[#050507] transition-transform ${
                        settings.includeAccountAgeBonus ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>

                <label className="flex items-center justify-between py-2 border-b border-white/[0.06] cursor-pointer">
                  <div>
                    <p className="text-xs font-medium text-slate-200">Show UID on Card</p>
                    <p className="text-[11px] text-slate-500">Toggle privacy masking on export</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showUidOnCard}
                    onClick={() =>
                      onUpdateSettings({ showUidOnCard: !settings.showUidOnCard })
                    }
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      settings.showUidOnCard ? 'bg-[#7DD3FC]/80' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-[#050507] transition-transform ${
                        settings.showUidOnCard ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              </div>

              {/* Player Profile */}
              <div className="space-y-3">
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
                  Identity Metadata
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">IGN</label>
                    <input
                      type="text"
                      maxLength={18}
                      value={profile.ign}
                      onChange={(e) => onUpdateProfile({ ign: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">UID</label>
                    <input
                      type="text"
                      maxLength={14}
                      value={profile.uid}
                      onChange={(e) =>
                        onUpdateProfile({ uid: e.target.value.replace(/\D/g, '') })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Year</label>
                    <input
                      type="number"
                      min={2018}
                      max={2026}
                      value={profile.accountYear}
                      onChange={(e) =>
                        onUpdateProfile({
                          accountYear: Math.max(2018, Math.min(2026, Number(e.target.value) || 2021)),
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Level</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={profile.level}
                      onChange={(e) =>
                        onUpdateProfile({
                          level: Math.max(1, Math.min(100, Number(e.target.value) || 60)),
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Server</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={profile.server}
                      onChange={(e) => onUpdateProfile({ server: e.target.value.toUpperCase() })}
                      className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#7DD3FC]/50"
                    />
                  </div>
                </div>
              </div>

              {/* Local-first guarantee */}
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#7DD3FC]/[0.05] border border-[#7DD3FC]/15">
                <IconShield size={16} className="text-[#7DD3FC] shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-slate-300">
                  100% offline-first vault. All inventory counts, valuations, and screenshots stay locally in your browser storage.
                </p>
              </div>

              {/* Reset Actions */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={() => {
                    onClearVault();
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl border border-white/10 text-xs font-medium text-slate-300 hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  Clear Vault
                </button>
                <button
                  onClick={() => {
                    onResetAll();
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl border border-white/10 text-xs font-medium text-slate-300 hover:bg-white/[0.06] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <IconRefresh size={13} />
                  Reset Demo
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
