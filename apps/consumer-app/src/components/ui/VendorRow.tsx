import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { MotiView } from "moti";
import { SmoothImage } from "./SmoothImage";
import { categoryMeta } from "../../lib/store-category";
import { color, soft } from "../../theme/tokens";

export type VendorLike = {
  id: string;
  name: string;
  category: string;
  logo_url?: string;
  tagline?: string;
  market_name?: string;
  city?: string;
  product_count?: number;
  distance_km?: number;
};

/** One vendor as a row: logo, name, where they trade and how much they stock. */
export function VendorRow({ vendor, onPress, index = 0 }: { vendor: VendorLike; onPress: () => void; index?: number }) {
  const meta = categoryMeta(vendor.category);
  const where = vendor.market_name ?? vendor.city ?? meta.label;
  const bits = [where];
  if (typeof vendor.product_count === "number") bits.push(`${vendor.product_count} product${vendor.product_count === 1 ? "" : "s"}`);
  if (typeof vendor.distance_km === "number") bits.push(`${vendor.distance_km.toFixed(1)} km`);
  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 340, delay: Math.min(index, 6) * 50 }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${vendor.name}, ${bits.join(", ")}`}
        style={({ pressed }) => [s.row, pressed && s.pressed]}
      >
        <SmoothImage uri={vendor.logo_url} fallbackIcon={meta.icon} style={s.logo} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.name} numberOfLines={1}>
            {vendor.name}
          </Text>
          <Text style={s.meta} numberOfLines={1}>
            {bits.join(" · ")}
          </Text>
        </View>
        <View style={s.visit}>
          <Text style={s.visitText}>Visit</Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: color.card,
    ...soft(2),
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.95 },
  logo: { width: 52, height: 52, borderRadius: 16 },
  name: { fontFamily: "Jakarta_700", fontSize: 15, color: color.ink },
  meta: { fontFamily: "Jakarta_400", fontSize: 12, color: color.textMuted, marginTop: 2 },
  visit: { height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: color.limeSoft, justifyContent: "center" },
  visitText: { fontFamily: "Jakarta_700", fontSize: 12, color: color.ink },
});
