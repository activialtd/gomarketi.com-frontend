import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { useNav } from "../../navigation/nav-context";
import { useCart } from "../../lib/cart-context";
import { useToast } from "../../components/ui/Toast";
import { ProductGrid } from "../../components/ui/ProductGrid";
import { VendorRow } from "../../components/ui/VendorRow";
import { MarketCard } from "../../components/ui/MarketCard";
import { RowSkeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/StateView";
import { VoiceSearchOverlay } from "../../components/ui/VoiceSearchOverlay";
import { searchAll, VendorResult } from "../../lib/api-client";
import { catalogueProductToAppProduct, vendorToStore } from "../../lib/catalogue-adapter";
import { useMarketDirectory } from "../../lib/markets";
import { getJSONPref, setJSONPref } from "../../lib/prefs";
import { Product } from "../../lib/types";
import { color, soft, space, HIT } from "../../theme/tokens";

type Tab = "all" | "products" | "vendors" | "markets";
const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "products", label: "Products" },
  { key: "vendors", label: "Vendors" },
  { key: "markets", label: "Markets" },
];
const POPULAR = ["iPhone", "MacBook", "Ankara", "Sneakers", "Rice", "Generator"];
const PAGE = 20;
const RECENT_KEY = "search.recent";

export function SearchScreen({ q: initialQ, voice }: { q?: string; voice?: boolean }) {
  const { pop, push, reset } = useNav();
  const { add } = useCart();
  const toast = useToast();
  const markets = useMarketDirectory();

  const [q, setQ] = useState(initialQ ?? "");
  const [tab, setTab] = useState<Tab>("all");
  const [listening, setListening] = useState(!!voice);
  const [recent, setRecent] = useState<string[]>([]);

  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<VendorResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const inputRef = useRef<TextInput>(null);
  const reqId = useRef(0);
  const offset = useRef(0);

  const term = q.trim();

  useEffect(() => {
    getJSONPref<string[]>(RECENT_KEY, []).then(setRecent);
  }, []);

  const remember = useCallback((t: string) => {
    const v = t.trim();
    if (v.length < 2) return;
    setRecent((r) => {
      const next = [v, ...r.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 8);
      setJSONPref(RECENT_KEY, next);
      return next;
    });
  }, []);

  const toProducts = (r: Awaited<ReturnType<typeof searchAll>>) => {
    const stores = new Map(r.stores.map((s) => [s.id, vendorToStore(s)]));
    return r.products.flatMap((p) => {
      const st = stores.get(p.store_id);
      return st ? [catalogueProductToAppProduct(p, st)] : [];
    });
  };

  const run = useCallback(async (t: string) => {
    const id = ++reqId.current;
    if (!t) {
      setLoading(false);
      setError(null);
      setProducts([]);
      setVendors([]);
      setSuggestions([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const r = await searchAll({ q: t, limit: PAGE });
      if (id !== reqId.current) return; // a newer keystroke won
      offset.current = r.products.length;
      setProducts(toProducts(r));
      setVendors(r.vendors);
      setSuggestions(r.suggestions.filter((sg) => sg.toLowerCase() !== t.toLowerCase()).slice(0, 6));
      setHasMore(r.productsHasMore);
    } catch (e) {
      if (id === reqId.current) setError(e);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  // Results follow the typing, 280ms after the last key.
  useEffect(() => {
    const t = setTimeout(() => run(term), term ? 280 : 0);
    return () => clearTimeout(t);
  }, [term, run]);

  const loadMore = async () => {
    if (!hasMore || loadingMore || loading || !term) return;
    setLoadingMore(true);
    const id = reqId.current;
    try {
      const r = await searchAll({ q: term, type: "products", limit: PAGE, offset: offset.current });
      if (id !== reqId.current) return;
      offset.current += r.products.length;
      setProducts((p) => {
        const seen = new Set(p.map((x) => x.id));
        return [...p, ...toProducts(r).filter((x) => !seen.has(x.id))];
      });
      setHasMore(r.productsHasMore && r.products.length > 0);
    } catch {
      // keep what we have; the next scroll will try again
    } finally {
      setLoadingMore(false);
    }
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    if (layoutMeasurement.height + contentOffset.y > contentSize.height - 600) loadMore();
  };

  const matchedMarkets = useMemo(() => {
    if (!term || !markets.entries) return [];
    const t = term.toLowerCase();
    return markets.entries.filter(
      (m) => m.name.toLowerCase().includes(t) || m.city.toLowerCase().includes(t) || m.state.toLowerCase().includes(t),
    );
  }, [term, markets.entries]);

  const pick = (t: string) => {
    setQ(t);
    remember(t);
    Keyboard.dismiss();
  };

  const addToCart = (p: Product) => {
    add(p);
    toast.show(`${p.name.trim()} added to cart`);
  };

  const showProducts = tab === "all" || tab === "products";
  const showVendors = tab === "all" || tab === "vendors";
  const showMarkets = tab === "all" || tab === "markets";
  const nothing =
    !loading &&
    !error &&
    !!term &&
    (showProducts ? products.length : 0) + (showVendors ? vendors.length : 0) + (showMarkets ? matchedMarkets.length : 0) === 0;

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <View style={s.bar}>
        <Pressable onPress={pop} hitSlop={HIT} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={22} color={color.ink} />
        </Pressable>
        <View style={[s.field, !!term && s.fieldOn]}>
          <Ionicons name="search" size={18} color={color.textMuted} />
          <TextInput
            ref={inputRef}
            value={q}
            onChangeText={setQ}
            placeholder="Search products, vendors, markets"
            placeholderTextColor={color.textFaint}
            style={s.input}
            autoFocus={!initialQ && !voice}
            returnKeyType="search"
            onSubmitEditing={() => remember(q)}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="Search"
          />
          {q.length > 0 ? (
            <Pressable
              onPress={() => {
                setQ("");
                inputRef.current?.focus();
              }} hitSlop={HIT} style={s.clear} accessibilityRole="button" accessibilityLabel="Clear search">
              <Ionicons name="close" size={14} color={color.textMuted} />
            </Pressable>
          ) : (
            <Pressable onPress={() => setListening(true)} hitSlop={HIT} accessibilityRole="button" accessibilityLabel="Search by voice">
              <Ionicons name="mic-outline" size={20} color={color.ink} />
            </Pressable>
          )}
        </View>
      </View>

      {!!term && (
        <View style={s.tabs} accessibilityRole="tablist">
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={[s.tab, on && s.tabOn]}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
              >
                <Text style={[s.tabText, on && s.tabTextOn]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScroll={onScroll}
        scrollEventThrottle={200}
        showsVerticalScrollIndicator={false}
      >
        {!term ? (
          <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: "timing", duration: 250 }}>
            {recent.length > 0 && (
              <>
                <View style={s.rowHead}>
                  <Text style={s.label}>RECENT</Text>
                  <Pressable
                    onPress={() => {
                      setRecent([]);
                      setJSONPref(RECENT_KEY, []);
                    }}
                    hitSlop={HIT}
                    accessibilityRole="button"
                  >
                    <Text style={s.link}>Clear</Text>
                  </Pressable>
                </View>
                {recent.map((r) => (
                  <Pressable key={r} onPress={() => pick(r)} style={s.recent} accessibilityRole="button">
                    <Ionicons name="time-outline" size={18} color={color.textMuted} />
                    <Text style={s.recentText} numberOfLines={1}>
                      {r}
                    </Text>
                    <Ionicons name="arrow-up-outline" size={16} color={color.textFaint} style={{ transform: [{ rotate: "-45deg" }] }} />
                  </Pressable>
                ))}
              </>
            )}
            <Text style={[s.label, { marginTop: recent.length ? 22 : 4 }]}>POPULAR</Text>
            <View style={s.chips}>
              {POPULAR.map((p) => (
                <Pressable key={p} onPress={() => pick(p)} style={s.chip} accessibilityRole="button">
                  <Ionicons name="trending-up" size={14} color={color.limeText} />
                  <Text style={s.chipText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          </MotiView>
        ) : (
          <>
            {suggestions.length > 0 && !loading && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sugRow} style={s.bleed} keyboardShouldPersistTaps="handled">
                {suggestions.map((sg) => (
                  <Pressable key={sg} onPress={() => pick(sg)} style={s.sug} accessibilityRole="button" accessibilityLabel={`Search ${sg}`}>
                    <Ionicons name="search" size={13} color={color.textMuted} />
                    <Text style={s.sugText}>{sg}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}

            {error ? (
              <ErrorState error={error} title="Search isn't working right now" onRetry={() => run(term)} />
            ) : loading && products.length === 0 && vendors.length === 0 ? (
              <View style={{ gap: 12 }}>
                <RowSkeleton />
                <ProductGrid products={[]} skeletons={4} />
              </View>
            ) : nothing ? (
              <EmptyState
                title={`Nothing for “${term}” yet`}
                message="Vendors are still adding stock. Try a shorter word, or look through a market."
                chips={POPULAR.slice(0, 3)}
                onChip={pick}
                actionLabel="Browse markets"
                onAction={() => reset("markets")}
              />
            ) : (
              <View style={{ opacity: loading ? 0.6 : 1 }}>
                {showVendors && vendors.length > 0 && (
                  <View style={s.section}>
                    <Text style={s.label}>VENDORS</Text>
                    {vendors.slice(0, tab === "vendors" ? 50 : 3).map((v, i) => (
                      <VendorRow
                        key={v.id}
                        vendor={v}
                        index={i}
                        onPress={() => {
                          remember(term);
                          push("store", { store: vendorToStore(v) });
                        }}
                      />
                    ))}
                  </View>
                )}
                {showMarkets && matchedMarkets.length > 0 && (
                  <View style={s.section}>
                    <Text style={s.label}>MARKETS</Text>
                    {matchedMarkets.slice(0, tab === "markets" ? 50 : 2).map((m, i) => (
                      <MarketCard key={m.id} market={m} index={i} onPress={() => push("marketDetail", { market: m })} />
                    ))}
                  </View>
                )}
                {showProducts && products.length > 0 && (
                  <View style={s.section}>
                    <Text style={s.label}>PRODUCTS</Text>
                    <ProductGrid
                      products={products}
                      onAdd={addToCart}
                      onOpen={(p) => {
                        remember(term);
                        push("product", { product: p });
                      }}
                    />
                    {loadingMore && <ActivityIndicator color={color.ink} style={{ marginTop: 16 }} />}
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {listening && (
        <VoiceSearchOverlay
          onResult={(t) => {
            setListening(false);
            pick(t);
          }}
          onCancel={() => setListening(false)}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  bar: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: space.gutter, paddingTop: 8, paddingBottom: 12 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.card, alignItems: "center", justifyContent: "center", ...soft(1) },
  field: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 14,
    paddingRight: 12,
  },
  fieldOn: { borderColor: color.lime },
  input: { flex: 1, fontFamily: "Jakarta_500", fontSize: 15, color: color.text, padding: 0 },
  clear: { width: 24, height: 24, borderRadius: 12, backgroundColor: color.panel, alignItems: "center", justifyContent: "center" },
  tabs: {
    flexDirection: "row",
    gap: 4,
    marginHorizontal: space.gutter,
    marginBottom: 6,
    padding: 4,
    borderRadius: 14,
    backgroundColor: "#ECF0E8",
  },
  tab: { flex: 1, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  tabOn: { backgroundColor: color.card, ...soft(1) },
  tabText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.textMuted },
  tabTextOn: { color: color.ink },
  scroll: { paddingHorizontal: space.gutter, paddingTop: 10, paddingBottom: 60 },
  bleed: { marginHorizontal: -space.gutter, marginBottom: 6 },
  rowHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  label: { fontFamily: "Jakarta_700", fontSize: 12, letterSpacing: 0.8, color: color.textMuted },
  link: { fontFamily: "Jakarta_600", fontSize: 13, color: color.limeText },
  recent: { flexDirection: "row", alignItems: "center", gap: 12, height: 48, borderBottomWidth: 1, borderBottomColor: color.line },
  recentText: { flex: 1, fontFamily: "Jakarta_500", fontSize: 15, color: color.text },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  chipText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
  sugRow: { gap: 8, paddingHorizontal: space.gutter },
  sug: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  sugText: { fontFamily: "Jakarta_500", fontSize: 13, color: color.text },
  section: { gap: 10, marginTop: 14 },
});
