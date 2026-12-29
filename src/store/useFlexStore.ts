import { useState, useEffect, useMemo, useCallback } from 'react';
import type {
  AccountProfile,
  FlexSettings,
  FlexSnapshot,
  ItemCategory,
  RarityTier,
  VaultEntry,
} from '../types';
import { CATALOG_BY_ID, calculateEntryValuation } from '../data/catalog';

const STORAGE_KEY = 'flex_vault_state_v1';

const DEFAULT_PROFILE: AccountProfile = {
  ign: 'VORTEX.OP',
  uid: '5184290761',
  server: 'ASIA / IN',
  level: 74,
  achievementPoints: 6240,
  mythicFashionCount: 38,
  collectionLevel: 52,
  conquerorFrames: 2,
  royalPassesMaxed: 14,
  accountYear: 2019,
};

const DEFAULT_SETTINGS: FlexSettings = {
  currency: 'INR',
  gameMode: 'BGMI',
  usdRate: 84,
  cardFinish: 'obsidian',
  valuationMode: 'market',
  showUidOnCard: true,
  includeAccountAgeBonus: true,
};

const DEFAULT_ENTRIES: VaultEntry[] = [
  { itemId: 'm416-glacier', quantity: 1, level: 5, addedAt: Date.now() - 86400000 },
  { itemId: 'glacier-helmet', quantity: 1, level: 1, addedAt: Date.now() - 43200000 },
];

const DEFAULT_SNAPSHOT: FlexSnapshot = {
  entries: DEFAULT_ENTRIES,
  deckDecisions: {
    'm416-glacier': 'added',
    'glacier-helmet': 'added',
  },
  deckHistory: [],
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
};

function loadSnapshot(): FlexSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SNAPSHOT;
    const parsed = JSON.parse(raw) as Partial<FlexSnapshot>;
    return {
      entries: Array.isArray(parsed.entries) ? parsed.entries : DEFAULT_ENTRIES,
      deckDecisions: parsed.deckDecisions ?? {},
      deckHistory: Array.isArray(parsed.deckHistory) ? parsed.deckHistory : [],
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

export function useFlexStore() {
  const [state, setState] = useState<FlexSnapshot>(loadSnapshot);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted private browsing
    }
  }, [state]);

  const addItem = useCallback((itemId: string, level = 1, qtyDelta = 1) => {
    setState((prev) => {
      const existing = prev.entries.find((e) => e.itemId === itemId);
      const nextEntries = existing
        ? prev.entries.map((e) =>
            e.itemId === itemId
              ? {
                  ...e,
                  quantity: Math.max(1, e.quantity + qtyDelta),
                  level: Math.max(e.level, level),
                }
              : e
          )
        : [
            {
              itemId,
              quantity: Math.max(1, qtyDelta),
              level,
              addedAt: Date.now(),
            },
            ...prev.entries,
          ];

      return {
        ...prev,
        entries: nextEntries,
        deckDecisions: { ...prev.deckDecisions, [itemId]: 'added' },
        deckHistory: [...prev.deckHistory.slice(-40), { itemId, action: 'added' }],
      };
    });
  }, []);

  const addCustomItem = useCallback(
    (payload: {
      name: string;
      category: ItemCategory;
      rarity: RarityTier;
      valueInr: number;
      uc: number;
    }) => {
      const id = `custom-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        entries: [
          {
            itemId: id,
            quantity: 1,
            level: 1,
            addedAt: Date.now(),
            customName: payload.name,
            customCategory: payload.category,
            customRarity: payload.rarity,
            customValueInr: payload.valueInr,
            customUc: payload.uc,
          },
          ...prev.entries,
        ],
      }));
    },
    []
  );

  const skipItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      deckDecisions: { ...prev.deckDecisions, [itemId]: 'skipped' },
      deckHistory: [...prev.deckHistory.slice(-40), { itemId, action: 'skipped' }],
    }));
  }, []);

  const undoLastDeckAction = useCallback(() => {
    setState((prev) => {
      if (prev.deckHistory.length === 0) return prev;
      const last = prev.deckHistory[prev.deckHistory.length - 1];
      const nextHistory = prev.deckHistory.slice(0, -1);
      const nextDecisions = { ...prev.deckDecisions };
      delete nextDecisions[last.itemId];

      let nextEntries = prev.entries;
      if (last.action === 'added') {
        nextEntries = prev.entries.filter((e) => e.itemId !== last.itemId);
      }

      return {
        ...prev,
        entries: nextEntries,
        deckDecisions: nextDecisions,
        deckHistory: nextHistory,
      };
    });
  }, []);

  const resetDeckDecisions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      deckDecisions: {},
      deckHistory: [],
    }));
  }, []);

  const updateEntry = useCallback(
    (itemId: string, patch: Partial<Pick<VaultEntry, 'quantity' | 'level'>>) => {
      setState((prev) => ({
        ...prev,
        entries: prev.entries
          .map((e) => (e.itemId === itemId ? { ...e, ...patch } : e))
          .filter((e) => e.quantity > 0),
      }));
    },
    []
  );

  const removeEntry = useCallback((itemId: string) => {
    setState((prev) => {
      const nextDecisions = { ...prev.deckDecisions };
      if (nextDecisions[itemId] === 'added') {
        delete nextDecisions[itemId];
      }
      return {
        ...prev,
        entries: prev.entries.filter((e) => e.itemId !== itemId),
        deckDecisions: nextDecisions,
      };
    });
  }, []);

  const mergeLoadout = useCallback(
    (
      items: { itemId: string; quantity: number; level: number }[],
      profilePatch?: Partial<AccountProfile>,
      replace = false
    ) => {
      setState((prev) => {
        const map = new Map<string, VaultEntry>();
        if (!replace) {
          prev.entries.forEach((e) => map.set(e.itemId, e));
        }
        const nextDecisions = replace ? {} : { ...prev.deckDecisions };

        for (const incoming of items) {
          const existing = map.get(incoming.itemId);
          map.set(incoming.itemId, {
            itemId: incoming.itemId,
            quantity: existing
              ? Math.max(existing.quantity, incoming.quantity)
              : incoming.quantity,
            level: existing
              ? Math.max(existing.level, incoming.level)
              : incoming.level,
            addedAt: Date.now(),
          });
          nextDecisions[incoming.itemId] = 'added';
        }

        return {
          ...prev,
          entries: Array.from(map.values()).sort((a, b) => b.addedAt - a.addedAt),
          deckDecisions: nextDecisions,
          profile: profilePatch ? { ...prev.profile, ...profilePatch } : prev.profile,
        };
      });
    },
    []
  );

  const updateProfile = useCallback((patch: Partial<AccountProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<FlexSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const clearVault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      entries: [],
      deckDecisions: {},
      deckHistory: [],
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_SNAPSHOT);
  }, []);

  const totals = useMemo(() => {
    let marketInr = 0;
    let totalUc = 0;
    let totalUnits = 0;
    const categoryTotals: Record<ItemCategory, number> = {
      gunlab: 0,
      xsuit: 0,
      mythic: 0,
      vehicle: 0,
      companion: 0,
      account: 0,
    };

    const valuedEntries = state.entries.map((entry) => {
      const catalogItem = CATALOG_BY_ID[entry.itemId];
      const val = calculateEntryValuation(
        catalogItem,
        entry.quantity,
        entry.level,
        entry.customValueInr,
        entry.customUc
      );
      marketInr += val.marketInr;
      totalUc += val.spendUc;
      totalUnits += entry.quantity;
      const cat = catalogItem?.category ?? entry.customCategory ?? 'mythic';
      categoryTotals[cat] += val.marketInr;

      return {
        entry,
        item: catalogItem,
        marketInr: val.marketInr,
        spendUc: val.spendUc,
        category: cat,
      };
    });

    // Optional subtle account-age & achievement baseline bonus
    const ageBonusInr = state.settings.includeAccountAgeBonus
      ? Math.max(0, 2026 - state.profile.accountYear) * 650 +
        Math.floor(state.profile.achievementPoints / 1000) * 400
      : 0;

    // Approximate UC->INR spend ratio for BGMI / PUBG Mobile (~1.15 INR per UC effective)
    const spendInr = Math.round(totalUc * (state.settings.gameMode === 'BGMI' ? 1.18 : 1.05));
    const displayTotalInr =
      state.settings.valuationMode === 'market'
        ? marketInr + ageBonusInr
        : Math.max(spendInr, marketInr * 0.45);

    const topItems = [...valuedEntries]
      .sort((a, b) => b.marketInr - a.marketInr)
      .slice(0, 4);

    return {
      marketInr: marketInr + ageBonusInr,
      itemsOnlyInr: marketInr,
      ageBonusInr,
      spendInr,
      displayTotalInr,
      totalUc,
      totalUnits,
      uniqueCount: state.entries.length,
      categoryTotals,
      valuedEntries,
      topItems,
    };
  }, [state.entries, state.profile, state.settings]);

  return {
    entries: state.entries,
    deckDecisions: state.deckDecisions,
    deckHistory: state.deckHistory,
    profile: state.profile,
    settings: state.settings,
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
  };
}
