import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { useLocation } from "../../hooks/useLocation";
import { useNav } from "../../navigation/nav-context";
import { useCart } from "../../lib/cart-context";
import { useToast } from "../../components/ui/Toast";
import { LocationSheet } from "../../components/LocationSheet";
import { ProductGrid } from "../../components/ui/ProductGrid";
import { MarketCard } from "../../components/ui/MarketCard";
import { VendorRow } from "../../components/ui/VendorRow";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/StateView";
import { TAB_BAR_SPACE } from "../../components/ui/TabBar";
import { searchAll, VendorResult } from "../../lib/api-client";
import { catalogueProductToAppProduct, vendorToStore } from "../../lib/catalogue-adapter";
import { useMarketDirectory } from "../../lib/markets";
import { Product } from "../../lib/types";
import { color, soft, space, HIT } from "../../theme/tokens";

const LOGO = require("../../../assets/woja-logo.png");
const SHORTCUTS = ["Phones", "Laptops", "Fabrics", "Shoes", "Food", "Furniture"];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function HomeScreen() {
  const loc = useLocation();
  const { push, reset } = useNav();
  const { add } = useCart();
  const toast = useToast();
  const markets = useMarketDirectory();

  const [products, setProducts] = useState<Product[] | null>(null);
  const [vendors, setVendors] = useState<VendorResult[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sheet, setSheet] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const r = await searchAll({ limit: 12 });
      const stores = new Map(r.stores.map((s) => [s.id, vendorToStore(s)]));
      setProducts(
        r.products.flatMap((p) => {
          const st = stores.get(p.store_id);
          return st ? [catalogueProductToAppProduct(p, st)] : [];
        }),
      );
      setVendors(r.stores.filter((s) => s.product_count > 0).slice(0, 4));
    } catch (e) {
      setError(e);
      setProducts((p) => p ?? []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Ask for location once, with our own explainer, shortly after the first
  // home render — never the bare system prompt on launch.
  useEffect(() => {
    if (loc.status === "ask" && !loc.dismissed) {
      const t = setTimeout(() => setSheet(true), 700);
      return () => clearTimeout(t);
    }
  }, [loc.status, loc.dismissed]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([load(), markets.reload()]);
    setRefreshing(false);
  };

  const addToCart = (p: Product) => {
    add(p);
    toast.show(`${p.name.trim()} added to cart`);
  };

  const place =
    loc.status === "ready" && loc.city
      ? loc.city
      : loc.status === "locating"
        ? "Finding you…"
        : "Set your area";

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={color.ink} colors={[color.ink]} />}
      >
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 420 }}
        >
          <View style={s.top}>
            <Image source={LOGO} style={s.logo} resizeMode="contain" accessibilityLabel="Woja" />
            <Pressable
              onPress={() => push("notifications")}
              hitSlop={HIT}
              style={s.roundBtn}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={20} color={color.ink} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => setSheet(true)}
            style={s.where}
            accessibilityRole="button"
            accessibilityLabel={`Delivery area: ${place}. Change`}
          >
            <Ionicons name="location" size={17} color={color.lime} />
            <Text style={s.whereLabel}>Deliver to</Text>
            <Text style={s.wherePlace} numberOfLines={1}>
              {place}
            </Text>
            {loc.status === "locating" ? (
              <ActivityIndicator size="small" color={color.textMuted} style={{ transform: [{ scale: 0.7 }] }} />
            ) : (
              <Ionicons name="chevron-down" size={15} color={color.ink} />
            )}
          </Pressable>

          <Text style={s.hello}>{greeting()}! What are you shopping for?</Text>

          <View style={s.search}>
            <Pressable
              onPress={() => push("search")}
              style={s.searchHit}
              accessibilityRole="search"
              accessibilityLabel="Search products, vendors and markets"
            >
              <Ionicons name="search" size={20} color={color.textMuted} />
              <Text style={s.searchText}>Search products, vendors, markets</Text>
            </Pressable>
            <Pressable
              onPress={() => push("search", { voice: true })}
              style={s.mic}
              accessibilityRole="button"
              accessibilityLabel="Search by voice"
            >
              <Ionicons name="mic-outline" size={20} color={color.ink} />
            </Pressable>
          </View>
        </MotiView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={s.bleed}>
          {SHORTCUTS.map((c) => (
            <Pressable
              key={c}
              onPress={() => push("search", { q: c })}
              style={({ pressed }) => [s.chip, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
              accessibilityLabel={`Search ${c}`}
            >
              <Text style={s.chipText}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHead title="Markets" onSeeAll={() => reset("markets")} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.marketRow} style={s.bleed}>
          {markets.entries
            ? markets.entries.slice(0, 6).map((m, i) => (
                <MarketCard
                  key={m.id}
                  market={m}
                  variant="compact"
                  index={i}
                  style={{ width: 172 }}
                  onPress={() => push("marketDetail", { market: m })}
                />
              ))
            : [0, 1, 2].map((i) => <Skeleton key={i} style={{ width: 172, height: 158, borderRadius: 22 }} />)}
        </ScrollView>

        <SectionHead title="Popular right now" />
        {error && products?.length === 0 ? (
          <ErrorState error={error} title="Couldn't load products" onRetry={load} />
        ) : (
          <ProductGrid
            products={products ?? []}
            skeletons={products ? 0 : 4}
            onAdd={addToCart}
            onOpen={(p) => push("product", { product: p })}
          />
        )}

        {vendors.length > 0 && (
          <>
            <SectionHead title="Vendors to know" />
            <View style={{ gap: 10 }}>
              {vendors.map((v, i) => (
                <VendorRow key={v.id} vendor={v} index={i} onPress={() => push("store", { store: vendorToStore(v) })} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <LocationSheet visible={sheet} onClose={() => setSheet(false)} />
    </SafeAreaView>
  );
}

function SectionHead({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={s.head}>
      <Text style={s.headTitle} accessibilityRole="header">
        {title}
      </Text>
      {onSeeAll && (
        <Pressable onPress={onSeeAll} hitSlop={HIT} accessibilityRole="button" accessibilityLabel={`See all ${title}`}>
          <Text style={s.seeAll}>See all</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  scroll: { paddingHorizontal: space.gutter, paddingTop: 8, paddingBottom: TAB_BAR_SPACE + 12 },
  bleed: { marginHorizontal: -space.gutter },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  logo: { width: 84, height: 47 },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: color.card,
    alignItems: "center",
    justifyContent: "center",
    ...soft(1),
  },
  where: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14, alignSelf: "flex-start", maxWidth: "100%" },
  whereLabel: { fontFamily: "Jakarta_400", fontSize: 13, color: color.textMuted },
  wherePlace: { fontFamily: "Jakarta_700", fontSize: 14, color: color.ink, flexShrink: 1 },
  hello: { fontFamily: "Fredoka_600", fontSize: 24, lineHeight: 30, color: color.ink, marginTop: 14 },
  search: {
    marginTop: 14,
    height: 56,
    borderRadius: 18,
    backgroundColor: color.card,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 6,
    ...soft(2),
  },
  searchHit: { flex: 1, height: "100%", flexDirection: "row", alignItems: "center", gap: 10 },
  searchText: { fontFamily: "Jakarta_400", fontSize: 14, color: color.textFaint },
  mic: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: color.limeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { gap: 8, paddingHorizontal: space.gutter, paddingTop: 14 },
  chip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    justifyContent: "center",
  },
  chipText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 26, marginBottom: 12 },
  headTitle: { fontFamily: "Fredoka_600", fontSize: 20, color: color.ink },
  seeAll: { fontFamily: "Jakarta_600", fontSize: 13, color: color.limeText },
  marketRow: { gap: 12, paddingHorizontal: space.gutter, paddingBottom: 6, paddingTop: 2 },
});
