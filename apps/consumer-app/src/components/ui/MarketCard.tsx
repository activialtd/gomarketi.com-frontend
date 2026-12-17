import React from "react";
import { View, Text, Image, Pressable, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { MotiView } from "moti";
import { SmoothImage } from "./SmoothImage";
import { MarketEntry, MARKET_ART, marketTheme, marketBlurb, marketPlace } from "../../lib/markets";
import { color, soft } from "../../theme/tokens";

/** A market's cover: its vendors' real product photos, or a drawing of what it sells. */
export function MarketCover({ market, height }: { market: MarketEntry; height: number }) {
  const p = market.photos;
  if (p.length === 0) {
    return (
      <Image
        source={MARKET_ART[marketTheme(market)]}
        style={{ width: "100%", height }}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
    );
  }
  if (p.length === 1) return <SmoothImage uri={p[0]} style={{ width: "100%", height }} />;
  return (
    <View style={[s.collage, { height }]}>
      <SmoothImage uri={p[0]} style={{ flex: 2 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <SmoothImage uri={p[1]} style={{ flex: 1 }} />
        {p[2] && <SmoothImage uri={p[2]} style={{ flex: 1 }} />}
      </View>
    </View>
  );
}

export function MarketCard({
  market,
  onPress,
  variant = "wide",
  index = 0,
  style,
}: {
  market: MarketEntry;
  onPress: () => void;
  variant?: "wide" | "compact";
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const n = market.vendors.length;
  const wide = variant === "wide";
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 380, delay: Math.min(index, 6) * 60 }}
      style={style}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${market.name}, ${n ? `${n} vendors` : "no vendors yet"}`}
        style={({ pressed }) => [s.card, pressed && s.pressed]}
      >
        <MarketCover market={market} height={wide ? 132 : 100} />
        <View style={[s.body, wide && s.bodyWide]}>
          <View style={{ flex: 1 }}>
            <Text style={[s.name, wide && s.nameWide]} numberOfLines={1}>
              {market.name}
            </Text>
            <Text style={s.meta} numberOfLines={1}>
              {wide ? `${marketPlace(market)} · ${marketBlurb(market)}` : `${marketPlace(market)} · ${n ? `${n} vendor${n === 1 ? "" : "s"}` : "coming soon"}`}
            </Text>
          </View>
          {wide && (
            <View style={[s.pill, !n && s.pillMuted]}>
              <Text style={[s.pillText, !n && { color: color.textMuted }]}>
                {n ? `${n} vendor${n === 1 ? "" : "s"}` : "Coming soon"}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    </MotiView>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 22, backgroundColor: color.card, overflow: "hidden", ...soft(2) },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.95 },
  collage: { flexDirection: "row", gap: 2, width: "100%" },
  body: { padding: 12 },
  bodyWide: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  name: { fontFamily: "Jakarta_700", fontSize: 14, color: color.ink },
  nameWide: { fontSize: 16 },
  meta: { fontFamily: "Jakarta_400", fontSize: 12, color: color.textMuted, marginTop: 2 },
  pill: { height: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: color.limeSoft, justifyContent: "center" },
  pillMuted: { backgroundColor: color.panel },
  pillText: { fontFamily: "Jakarta_700", fontSize: 12, color: color.ink },
});
