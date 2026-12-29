export type TabId = 'DECK' | 'VAULT' | 'SCAN' | 'CARD';

export type CurrencyCode = 'INR' | 'USD';

export type GameMode = 'BGMI' | 'PUBGM';

export type CardFinish = 'obsidian' | 'glacier' | 'graphite';

export type ItemCategory =
  | 'gunlab'
  | 'xsuit'
  | 'mythic'
  | 'vehicle'
  | 'companion'
  | 'account';

export type RarityTier =
  | 'ULTIMATE'
  | 'X-SUIT'
  | 'MYTHIC'
  | 'LEGENDARY'
  | 'OG RARE';

export interface CatalogItem {
  id: string;
  name: string;
  subtitle: string;
  category: ItemCategory;
  rarity: RarityTier;
  /** Base estimated market value in INR at level 1 / qty 1 */
  baseValueInr: number;
  /** Typical UC spend estimate to acquire at level 1 */
  baseUc: number;
  /** Optional upgrade level system (e.g. Gun Labs 1..7, X-Suits 1..6) */
  maxLevel?: number;
  levelLabel?: string;
  /** Additional INR value per upgrade level above 1 */
  levelValueStepInr?: number[];
  /** Additional UC spend per upgrade level above 1 */
  levelUcStep?: number[];
  /** Short technical spec code for the playing card */
  code: string;
  /** Community demand rating 1..100 */
  liquidity: number;
  /** Year / Season origin */
  origin: string;
  /** Brief valuation note shown on card flip/detail */
  note: string;
  /** Vector icon motif key */
  motif:
    | 'rifle'
    | 'glacier'
    | 'armor'
    | 'crown'
    | 'car'
    | 'helm'
    | 'paw'
    | 'badge'
    | 'flame'
    | 'crystal'
    | 'wing'
    | 'clock';
}

export interface VaultEntry {
  itemId: string;
  quantity: number;
  level: number;
  addedAt: number;
  customName?: string;
  customCategory?: ItemCategory;
  customRarity?: RarityTier;
  customValueInr?: number;
  customUc?: number;
}

export interface AccountProfile {
  ign: string;
  uid: string;
  server: string;
  level: number;
  achievementPoints: number;
  mythicFashionCount: number;
  collectionLevel: number;
  conquerorFrames: number;
  royalPassesMaxed: number;
  accountYear: number;
}

export interface FlexSettings {
  currency: CurrencyCode;
  gameMode: GameMode;
  usdRate: number;
  cardFinish: CardFinish;
  /** Valuation basis: 'market' resale vs 'spend' total UC cost */
  valuationMode: 'market' | 'spend';
  showUidOnCard: boolean;
  includeAccountAgeBonus: boolean;
}

export interface FlexSnapshot {
  entries: VaultEntry[];
  deckDecisions: Record<string, 'added' | 'skipped'>;
  deckHistory: { itemId: string; action: 'added' | 'skipped' }[];
  profile: AccountProfile;
  settings: FlexSettings;
}

export interface PresetLoadout {
  id: string;
  name: string;
  tag: string;
  summary: string;
  items: { itemId: string; quantity: number; level: number }[];
  profilePatch: Partial<AccountProfile>;
}
