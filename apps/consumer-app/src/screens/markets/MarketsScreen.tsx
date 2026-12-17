import React, { useMemo, useState } from "react";
import { ScrollView, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MarketCard } from "../../components/ui/MarketCard";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/StateView";
import { TAB_BAR_SPACE } from "../../components/ui/TabBar";
import { useMarketDirectory } from "../../lib/markets";
import { useNav } from "../../navigation/nav-context";
import { color, space } from "../../theme/tokens";

export function MarketsScreen() {
  const { push } = useNav();
  const { entries, loading, error, reload } = useMarketDirectory();
  const [filter, setFilter] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  const states = useMemo(() => {
    const set = new Set((entries ?? []).map((e) => e.state).filter((st) => st && st.toLowerCase() !== "any"));
    return ["All", "Has vendors", ...Array.from(set).sort()];
  }, [entries]);

  const shown = useMemo(() => {
    const list = entries ?? [];
    if (filter === "All") return list;
    if (filter === "Has vendors") return list.filter((e) => e.vendors.length > 0);
    return list.filter((e) => e.state === filter);
  }, [entries, filter]);

  const placeCount = useMemo(() => {
    const set = new Set((entries ?? []).map((e) => e.state).filter((st) => st && st.toLowerCase() !== "any"));
    return Array.from(set).join(" and ");
  }, [entries]);

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await reload();
              setRefreshing(false);
            }}
            tintColor={color.ink}
            colors={[color.ink]}
          />
        }
      >
        <Text style={s.title} accessibilityRole="header">
          Markets
        </Text>
        <Text style={s.sub}>
          {entries ? `${entries.length} markets${placeCount ? ` in ${placeCount}` : ""}` : "The markets you already know"}
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.bleed} contentContainerStyle={s.chips}>
          {states.map((f) => {
            const on = f === filter;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                style={[s.chip, on && s.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[s.chipText, on && s.chipTextOn]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {error && !entries ? (
          <ErrorState error={error} title="Couldn't load markets" onRetry={reload} />
        ) : loading && !entries ? (
          <View style={{ gap: 14 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} style={{ height: 196, borderRadius: 22 }} />
            ))}
          </View>
        ) : shown.length === 0 ? (
          <EmptyState title="No markets here yet" message="Try another filter." actionLabel="Show all" onAction={() => setFilter("All")} />
        ) : (
          <View style={{ gap: 14 }}>
            {shown.map((m, i) => (
              <MarketCard key={m.id} market={m} index={i} onPress={() => push("marketDetail", { market: m })} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  scroll: { paddingHorizontal: space.gutter, paddingTop: 12, paddingBottom: TAB_BAR_SPACE + 12 },
  title: { fontFamily: "Fredoka_600", fontSize: 30, lineHeight: 36, color: color.ink },
  sub: { fontFamily: "Jakarta_400", fontSize: 14, color: color.textMuted, marginTop: 4 },
  bleed: { marginHorizontal: -space.gutter, marginVertical: 16 },
  chips: { gap: 8, paddingHorizontal: space.gutter },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    justifyContent: "center",
  },
  chipOn: { backgroundColor: color.ink, borderColor: color.ink },
  chipText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
  chipTextOn: { color: color.onInk },
});
