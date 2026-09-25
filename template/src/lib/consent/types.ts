export const REGIONS = ["eea", "uk", "us", "unknown"] as const;

export type RegionCode = (typeof REGIONS)[number];

export type ConsentSource = "default" | "banner" | "osano" | "gpc";

/** Region-aware consent categories. Necessary storage is always on. */
export interface ConsentState {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  /** True only when sale or share of personal information is allowed. */
  saleOfData: boolean;
  region: RegionCode;
  gpc: boolean;
  source: ConsentSource;
  updatedAt: string;
}

export interface CmpAdapter {
  name: string;
  /** Return null when the CMP is not loaded yet. */
  read(): ConsentState | null;
  subscribe(listener: (state: ConsentState) => void): () => void;
  openPreferences?(): void;
}

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  saleOfData: boolean;
}
