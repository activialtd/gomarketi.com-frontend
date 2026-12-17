import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
  StyleSheet,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { searchStores, searchAll, Market, StoreResult } from "../../lib/api-client";
import { usePaginatedList } from "../../hooks/usePaginatedList";
import { useNav } from "../../navigation/nav-context";
import { useCart } from "../../lib/cart-context";
import { useMarketDirectory, MarketEntry, marketBlurb, marketPlace } from "../../lib/markets";
import { catalogueProductToAppProduct, vendorToStore } from "../../lib/catalogue-adapter";
import { Product } from "../../lib/types";
import { MarketCover } from "../../components/ui/MarketCard";
import { VendorRow } from "../../components/ui/VendorRow";
import { ProductGrid } from "../../components/ui/ProductGrid";
import { RowSkeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/StateView";
import { LoadError } from "../../components/ui/LoadError";
import { CartBar, CART_BAR_SPACE } from "../../components/ui/CartBar";
import { useToast } from "../../components/ui/Toast";
import { color, soft, space, HIT } from "../../theme/tokens";

const PAGE_SIZE = 20;

export function MarketDetailScreen({ market }: { market: Market }) {
  const { push, pop } = useNav();
  const { add } = useCart();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const dir = useMarketDirectory();
  const entry: MarketEntry = useMemo(
    () => dir.entries?.find((e) => e.id === market.id) ?? { ...market, vendors: [], photos: [] },
    [dir.entries, market],
  );

  const fetcher = useCallback(
    (offset: number, limit: number) =>
      searchStores({ marketId: market.id, limit, offset }).then((page) => ({ items: page.stores, hasMore: page.hasMore })),
    [market.id],
  );
  const { items: stores, loading, loadingMore, hasMore, loadMore, error, retry } = usePaginatedList<StoreResult>(
    fetcher,
    PAGE_SIZE,
    [market.id],
  );

  // Product counts come from the directory's vendor list, when it has them.
  const counts = useMemo(() => new Map(entry.vendors.map((v) => [v.id, v.product_count])), [entry.vendors]);

  const [products, setProducts] = useState<Product[] | null>(null);
  useEffect(() => {
    const ids = stores.map((s) => s.id);
    if (!ids.length) {
      if (!loading) setProducts([]);
      return;
    }
    let alive = true;
    searchAll({ type: "products", storeIds: ids, limit: 12 })
      .then((r) => {
        if (!alive) return;
        const byId = new Map(stores.map((s) => [s.id, s]));
        r.stores.forEach((v) => !byId.has(v.id) && byId.set(v.id, vendorToStore(v)));
        setProducts(r.products.flatMap((p) => (byId.get(p.store_id) ? [catalogueProductToAppProduct(p, byId.get(p.store_id)!)] : [])));
      })
      .catch(() => alive && setProducts([]));
    return () => {
      alive = false;
    };
  }, [stores.length, loading]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    if (contentSize.height - layoutMeasurement.height - contentOffset.y < 500 && hasMore && !loadingMore) loadMore();
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={200}
        contentContainerStyle={{ paddingBottom: CART_BAR_SPACE + insets.bottom }}
      >
        <View>
          <MarketCover market={entry} height={210 + insets.top} />
          <LinearGradient
            colors={["rgba(8,40,20,0.55)", "rgba(8,40,20,0)"]}
            style={[StyleSheet.absoluteFill, { height: insets.top + 90 }]}
            pointerEvents="none"
          />
          <View style={[s.coverBar, { top: insets.top + 8 }]}>
            <Pressable onPress={pop} hitSlop={HIT} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Back">
              <Ionicons name="chevron-back" size={22} color={color.ink} />
            </Pressable>
          </View>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 14 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={s.info}
        >
          <Text style={s.title} accessibilityRole="header">
            {market.name}
          </Text>
          <View style={s.metaRow}>
            <Ionicons name="location" size={14} color={color.lime} />
            <Text style={s.meta}>
              {marketPlace(market)} · {marketBlurb(market)}
            </Text>
          </View>
        </MotiView>

        <View style={s.body}>
          <Text style={s.label}>VENDORS</Text>
          {error ? (
            <LoadError title="Couldn't load vendors" message={error} onRetry={retry} />
          ) : loading ? (
            <View style={{ gap: 10 }}>
              <RowSkeleton />
              <RowSkeleton />
            </View>
          ) : stores.length === 0 ? (
            <EmptyState
              title="No vendors here yet"
              message={`We're signing up traders in ${market.name}. Meanwhile, search across every market.`}
              actionLabel="Search Woja"
              onAction={() => push("search")}
            />
          ) : (
            <View style={{ gap: 10 }}>
              {stores.map((st, i) => (
                <VendorRow
                  key={st.id}
                  index={i}
                  vendor={{ ...st, product_count: counts.get(st.id) }}
                  onPress={() => push("store", { store: st })}
                />
              ))}
              {loadingMore && <ActivityIndicator color={color.ink} style={{ marginTop: 8 }} />}
            </View>
          )}

          {!!products?.length && (
            <>
              <Text style={[s.label, { marginTop: 22 }]}>FROM THIS MARKET</Text>
              <ProductGrid
                products={products}
                onAdd={(p) => {
                  add(p);
                  toast.show(`${p.name.trim()} added to cart`);
                }}
                onOpen={(p) => push("product", { product: p })}
              />
            </>
          )}
        </View>
      </ScrollView>
      <CartBar />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  coverBar: { position: "absolute", left: 16 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
    ...soft(2),
  },
  info: {
    marginTop: -28,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    backgroundColor: color.card,
    ...soft(4),
  },
  title: { fontFamily: "Fredoka_600", fontSize: 24, lineHeight: 30, color: color.ink },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  meta: { fontFamily: "Jakarta_500", fontSize: 13, color: color.textMuted, flexShrink: 1 },
  body: { paddingHorizontal: space.gutter, paddingTop: 20, gap: 10 },
  label: { fontFamily: "Jakarta_700", fontSize: 12, letterSpacing: 0.8, color: color.textMuted },
});
