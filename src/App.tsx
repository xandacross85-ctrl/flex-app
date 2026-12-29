import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import type { TabId } from './types';
import { useFlexStore } from './store/useFlexStore';
import { TopBar } from './components/TopBar';
import { LiquidPillNav } from './components/LiquidPillNav';
import { DeckView } from './components/DeckView';
import { VaultView } from './components/VaultView';
import { ScanView } from './components/ScanView';
import { CardView } from './components/CardView';
import { SettingsModal } from './components/SettingsModal';
import { IconCheck } from './components/Icons';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('DECK');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const {
    deckDecisions,
    deckHistory,
    profile,
    settings,
    totals,
    addItem,
    addCustomItem,
    skipItem,
    undoLastDeckAction,
    resetDeckDecisions,
    updateEntry,
    removeEntry,
    mergeLoadout,
    updateProfile,
    updateSettings,
    clearVault,
    resetAll,
  } = useFlexStore();

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleToggleCurrency = () => {
    const next = settings.currency === 'INR' ? 'USD' : 'INR';
    updateSettings({ currency: next });
    notify(`Switched display currency to ${next}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full flex-ambient-bg flex justify-center">
        {/* Mobile-first obsidian app shell */}
        <div className="relative w-full max-w-[430px] min-h-screen flex flex-col border-x border-white/[0.04]">
          <TopBar
            totalValueInr={totals.displayTotalInr}
            currency={settings.currency}
            usdRate={settings.usdRate}
            gameMode={settings.gameMode}
            valuationMode={settings.valuationMode}
            onToggleCurrency={handleToggleCurrency}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          {/* Subtle zero-emoji toast notification */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="fixed top-[66px] left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full glass-surface-elevated border border-[#7DD3FC]/30 flex items-center gap-2 pointer-events-none max-w-[380px]"
              >
                <IconCheck size={12} className="text-[#7DD3FC] shrink-0" />
                <span className="text-[11px] font-mono text-slate-200 truncate">
                  {toast}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated Tab Views */}
          <main className="flex-1 relative overflow-x-clip">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'DECK' && (
                  <DeckView
                    decisions={deckDecisions}
                    canUndo={deckHistory.length > 0}
                    currency={settings.currency}
                    usdRate={settings.usdRate}
                    valuationMode={settings.valuationMode}
                    onAdd={(id, lv) => {
                      addItem(id, lv, 1);
                      notify('Added to Vault');
                    }}
                    onSkip={skipItem}
                    onUndo={() => {
                      undoLastDeckAction();
                      notify('Reverted last card');
                    }}
                    onResetDeck={() => {
                      resetDeckDecisions();
                      notify('Deck re-dealt');
                    }}
                  />
                )}

                {activeTab === 'VAULT' && (
                  <VaultView
                    valuedEntries={totals.valuedEntries}
                    categoryTotals={totals.categoryTotals}
                    totalItemsInr={totals.itemsOnlyInr}
                    totalUc={totals.totalUc}
                    currency={settings.currency}
                    usdRate={settings.usdRate}
                    onUpdateEntry={updateEntry}
                    onRemoveEntry={(id) => {
                      removeEntry(id);
                      notify('Removed asset');
                    }}
                    onAddCustom={(payload) => {
                      addCustomItem(payload);
                      notify('Custom asset added');
                    }}
                    onJumpToDeck={() => setActiveTab('DECK')}
                  />
                )}

                {activeTab === 'SCAN' && (
                  <ScanView
                    profile={profile}
                    currency={settings.currency}
                    usdRate={settings.usdRate}
                    onMergeLoadout={mergeLoadout}
                    onUpdateProfile={updateProfile}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'CARD' && (
                  <CardView
                    profile={profile}
                    settings={settings}
                    totalValueInr={totals.displayTotalInr}
                    totalUc={totals.totalUc}
                    uniqueCount={totals.uniqueCount}
                    topItems={totals.topItems}
                    onUpdateSettings={updateSettings}
                    onNotify={notify}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <LiquidPillNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            vaultCount={totals.uniqueCount}
          />

          <SettingsModal
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            settings={settings}
            profile={profile}
            onUpdateSettings={updateSettings}
            onUpdateProfile={updateProfile}
            onClearVault={() => {
              clearVault();
              notify('Vault cleared');
            }}
            onResetAll={() => {
              resetAll();
              notify('Demo vault restored');
            }}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
