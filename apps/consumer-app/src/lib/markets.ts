import { useCallback, useEffect, useState } from "react";
import { getMarkets, searchAll, Market, VendorResult } from "./api-client";

export type MarketTheme = "fabric" | "produce" | "tech" | "auto" | "general";

export const MARKET_ART: Record<MarketTheme, number> = {
  fabric: require("../../assets/markets/fabric.png"),
  produce: require("../../assets/markets/produce.png"),
  tech: require("../../assets/markets/tech.png"),
  auto: require("../../assets/markets/auto.png"),
  general: require("../../assets/markets/general.png"),
};

const THEME_WORDS: [MarketTheme, string[]][] = [
  ["tech", ["computer", "alaba", "village", "electronic", "gadget"]],
  ["auto", ["ladipo", "spare", "auto", "motor"]],
  ["produce", ["mile 12", "oyingbo", "agege", "farm", "food", "fish"]],
  ["fabric", ["balogun", "tejuosho", "onitsha", "fabric", "textile", "lace"]],
];

const THEME_BLURB: Record<MarketTheme, string> = {
  tech: "phones, laptops, gadgets",
  auto: "car parts, accessories",
  produce: "fresh food, produce",
  fabric: "fabrics, fashion",
  general: "a bit of everything",
};

/** What a market is known for, by name — drives its drawn cover and blurb. */
export function marketTheme(m: Pick<Market, "name">): MarketTheme {
  const n = m.name.toLowerCase();
  for (const [theme, words] of THEME_WORDS) if (words.some((w) => n.includes(w))) return theme;
  return "general";
}

export function marketBlurb(m: Pick<Market, "name">) {
  return THEME_BLURB[marketTheme(m)];
}

/** "Lagos Island" or "Lagos Island, Lagos" — skips the "Any" placeholder rows use. */
export function marketPlace(m: Market) {
  const parts = [m.city, m.state].filter((p) => p && p.toLowerCase() !== "any");
  return parts.length ? parts[0] : "Everywhere";
}

export type MarketEntry = Market & {
  vendors: VendorResult[];
  /** Up to three product photos from this market's vendors, for its cover. */
  photos: string[];
};

let cache: { at: number; entries: MarketEntry[] } | null = null;
let inflight: Promise<MarketEntry[]> | null = null;
const TTL_MS = 5 * 60_000;

async function loadDirectory(): Promise<MarketEntry[]> {
  const [markets, vendorRes] = await Promise.all([
    getMarkets(),
    searchAll({ type: "vendors", limit: 100 }).catch(() => null),
  ]);
  const byMarket = new Map<string, VendorResult[]>();
  for (const v of vendorRes?.vendors ?? []) {
    if (!v.market_id) continue;
    byMarket.set(v.market_id, [...(byMarket.get(v.market_id) ?? []), v]);
  }
  const entries: MarketEntry[] = await Promise.all(
    markets.map(async (m) => {
      const vendors = byMarket.get(m.id) ?? [];
      let photos: string[] = [];
      const stocked = vendors.filter((v) => v.product_count > 0).map((v) => v.id);
      if (stocked.length) {
        try {
          const r = await searchAll({ type: "products", storeIds: stocked, limit: 6 });
          photos = r.products.map((p) => p.images?.[0]).filter(Boolean).slice(0, 3) as string[];
        } catch {
          // the drawn cover is a fine fallback
        }
      }
      return { ...m, vendors, photos };
    }),
  );
  // Markets with vendors first, busiest first; the rest keep the API's order.
  return entries
    .map((e, i) => ({ e, i }))
    .sort((a, b) => b.e.vendors.length - a.e.vendors.length || a.i - b.i)
    .map(({ e }) => e);
}

/** Markets with their vendors and cover photos, shared across screens. */
export function useMarketDirectory() {
  const [entries, setEntries] = useState<MarketEntry[] | null>(cache?.entries ?? null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(!cache);

  const load = useCallback(async (force = false) => {
    if (!force && cache && Date.now() - cache.at < TTL_MS) {
      setEntries(cache.entries);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      inflight = inflight ?? loadDirectory();
      const e = await inflight;
      cache = { at: Date.now(), entries: e };
      setEntries(e);
    } catch (err) {
      setError(err);
    } finally {
      inflight = null;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { entries, loading, error, reload: () => load(true) };
}
