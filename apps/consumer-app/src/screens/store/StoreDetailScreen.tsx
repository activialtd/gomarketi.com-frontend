import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Share,
  ActivityIndicator,
  StatusBar,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { getStoreProducts, StoreResult, CatalogueProduct } from "../../lib/api-client";
import { catalogueProductToAppProduct } from "../../lib/catalogue-adapter";
import { Product } from "../../lib/types";
import { useCart } from "../../lib/cart-context";
import { useNav } from "../../navigation/nav-context";
import { usePaginatedList } from "../../hooks/usePaginatedList";
import { categoryMeta } from "../../lib/store-category";
import { ProductGrid } from "../../components/ui/ProductGrid";
import { SmoothImage } from "../../components/ui/SmoothImage";
import { EmptyState } from "../../components/ui/StateView";
import { LoadError } from "../../components/ui/LoadError";
import { CartBar, CART_BAR_SPACE } from "../../components/ui/CartBar";
import { useToast } from "../../components/ui/Toast";
import { color, soft, space, HIT } from "../../theme/tokens";

const PAGE_SIZE = 20;
type Sort = "all" | "offers" | "low" | "high";
const SORTS: { key: Sort; label: string }[] = [
  { key: "all", label: "All" },
  { key: "offers", label: "Takes offers" },
  { key: "low", label: "Lowest price" },
  { key: "high", label: "Highest price" },
];

export function StoreDetailScreen({ store }: { store: StoreResult }) {
  const { add } = useCart();
  const { push, pop } = useNav();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<Sort>("all");
  const meta = categoryMeta(store.category);

  const fetcher = useCallback(
    (offset: number, limit: number) => {
      const page = Math.floor(offset / limit) + 1;
      return getStoreProducts(store.id, page, limit).then((res) => ({
        items: res.products.map((p: CatalogueProduct) => catalogueProductToAppProduct(p, store)),
        hasMore: res.hasMore,
      }));
    },
    [store.id],
  );
  const { items: products, loading, loadingMore, hasMore, loadMore, error, retry } = usePaginatedList<Product>(
    fetcher,
    PAGE_SIZE,
    [store.id],
  );

  const shown = useMemo(() => {
    let list = products;
    if (sort === "offers") list = list.filter((p) => p.isNegotiable);
    if (sort === "low") list = [...list].sort((a, b) => a.priceKobo - b.priceKobo);
    if (sort === "high") list = [...list].sort((a, b) => b.priceKobo - a.priceKobo);
    return list;
  }, [products, sort]);

  const takesOffers = products.some((p) => p.isNegotiable);
  const where = store.market_name ?? [store.city, store.state].filter(Boolean).join(", ");

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    if (hasMore && !loadingMore && layoutMeasurement.height + contentOffset.y > contentSize.height - 700) loadMore();
  };

  const share = () => {
    Share.share({ message: `${store.name} on Woja: https://${store.slug}.wojalo.com` }).catch(() => {});
  };

  const addToCart = (p: Product) => {
    add(p);
    toast.show(`${p.name.trim()} added to cart`);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={200}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: CART_BAR_SPACE + insets.bottom }}
      >
        <View style={[s.cover, { height: 170 + insets.top }]}>
          {store.hero_image_url ? (
            <SmoothImage uri={store.hero_image_url} style={StyleSheet.absoluteFill} background={color.ink} />
          ) : (
            <>
              <View style={[s.blob, { width: 220, height: 220, top: -60, right: -50, opacity: 0.22 }]} />
              <View style={[s.blob, { width: 150, height: 150, bottom: -50, left: -30, opacity: 0.14 }]} />
            </>
          )}
          <View style={[s.coverBar, { top: insets.top + 8 }]}>
            <Pressable onPress={pop} hitSlop={HIT} style={s.glassBtn} accessibilityRole="button" accessibilityLabel="Back">
              <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
            </Pressable>
            <Pressable onPress={share} hitSlop={HIT} style={s.glassBtn} accessibilityRole="button" accessibilityLabel="Share this store">
              <Ionicons name="share-outline" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 420 }}
          style={s.info}
        >
          <View style={s.infoTop}>
            <SmoothImage uri={store.logo_url} fallbackIcon={meta.icon} style={s.logo} background={color.panel} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.name} accessibilityRole="header" numberOfLines={2}>
                {store.name}
              </Text>
              <Text style={s.tagline} numberOfLines={2}>
                {store.tagline || meta.label}
              </Text>
            </View>
          </View>
          <View style={s.pills}>
            {!!where && (
              <View style={s.pill}>
                <Ionicons name="location" size={13} color={color.lime} />
                <Text style={s.pillText} numberOfLines={1}>
                  {where}
                </Text>
              </View>
            )}
            {!loading && !error && (
              <View style={s.pill}>
                <Text style={s.pillText}>
                  {products.length}
                  {hasMore ? "+" : ""} product{products.length === 1 ? "" : "s"}
                </Text>
              </View>
            )}
            {takesOffers && (
              <View style={[s.pill, { backgroundColor: color.limeSoft }]}>
                <Text style={[s.pillText, { color: color.limeText }]}>Takes offers</Text>
              </View>
            )}
          </View>
        </MotiView>

        <View style={s.body}>
          {products.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sorts} style={s.bleed}>
              {SORTS.filter((o) => o.key !== "offers" || takesOffers).map((o) => {
                const on = sort === o.key;
                return (
                  <Pressable
                    key={o.key}
                    onPress={() => setSort(o.key)}
                    style={[s.sort, on && s.sortOn]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                  >
                    <Text style={[s.sortText, on && s.sortTextOn]}>{o.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {error ? (
            <LoadError title="Couldn't load this store" message={error} onRetry={retry} />
          ) : loading ? (
            <ProductGrid products={[]} skeletons={4} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products yet"
              message={`${store.name} hasn't added anything to Woja yet. Check back soon.`}
              actionLabel="Search other vendors"
              onAction={() => push("search")}
            />
          ) : shown.length === 0 ? (
            <EmptyState title="Nothing matches" message="Try another filter." actionLabel="Show everything" onAction={() => setSort("all")} />
          ) : (
            <>
              <ProductGrid products={shown} showVendor={false} onAdd={addToCart} onOpen={(p) => push("product", { product: p })} />
              {loadingMore && <ActivityIndicator color={color.ink} style={{ marginTop: 18 }} />}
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
  cover: { backgroundColor: color.ink, overflow: "hidden" },
  blob: { position: "absolute", borderRadius: 999, backgroundColor: color.lime },
  coverBar: { position: "absolute", left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  glassBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    marginTop: -46,
    marginHorizontal: 16,
    borderRadius: 24,
    backgroundColor: color.card,
    padding: 16,
    gap: 12,
    ...soft(4),
  },
  infoTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  logo: { width: 64, height: 64, borderRadius: 18 },
  name: { fontFamily: "Fredoka_600", fontSize: 24, lineHeight: 29, color: color.ink },
  tagline: { fontFamily: "Jakarta_400", fontSize: 13, color: color.textMuted, marginTop: 2 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: color.panel,
    maxWidth: "100%",
  },
  pillText: { fontFamily: "Jakarta_600", fontSize: 12, color: color.ink, flexShrink: 1 },
  body: { paddingHorizontal: space.gutter, paddingTop: 18, gap: 14 },
  bleed: { marginHorizontal: -space.gutter },
  sorts: { gap: 8, paddingHorizontal: space.gutter },
  sort: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    justifyContent: "center",
  },
  sortOn: { backgroundColor: color.ink, borderColor: color.ink },
  sortText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
  sortTextOn: { color: color.onInk },
});
