import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { Product } from "../../lib/types";
import { formatKobo } from "../../lib/order-status";
import { SmoothImage } from "./SmoothImage";
import { color, soft, HIT } from "../../theme/tokens";

/**
 * The one product card: square photo, name, vendor, price and a quick add.
 * `width` is set by the grid so two cards always fill a row evenly.
 */
export function ProductCard({
  product,
  width,
  index = 0,
  onAdd,
  onOpen,
  showVendor = true,
}: {
  product: Product;
  width?: number;
  index?: number;
  onAdd?: (p: Product) => void;
  onOpen?: (p: Product) => void;
  showVendor?: boolean;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 360, delay: Math.min(index, 6) * 50 }}
      style={width ? { width } : undefined}
    >
      <Pressable
        onPress={() => onOpen?.(product)}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${formatKobo(product.priceKobo)}, from ${product.vendor}`}
        style={({ pressed }) => [s.card, pressed && s.pressed]}
      >
        <View>
          <SmoothImage
            uri={product.images[0]}
            fallbackIcon={product.icon}
            style={s.photo}
          />
          {product.isNegotiable && (
            <View style={s.tag}>
              <Text style={s.tagText}>Negotiable</Text>
            </View>
          )}
        </View>
        <View style={s.meta}>
          <Text numberOfLines={2} style={s.name}>
            {product.name.trim()}
          </Text>
          {showVendor && (
            <Text numberOfLines={1} style={s.vendor}>
              {product.vendor}
            </Text>
          )}
          <View style={s.row}>
            <Text style={s.price} numberOfLines={1} adjustsFontSizeToFit>
              {formatKobo(product.priceKobo)}
            </Text>
            {onAdd && (
              <Pressable
                onPress={() => onAdd(product)}
                hitSlop={HIT}
                accessibilityRole="button"
                accessibilityLabel={`Add ${product.name} to cart`}
                style={({ pressed }) => [s.add, pressed && { transform: [{ scale: 0.9 }] }]}
              >
                <Ionicons name="add" size={20} color={color.onInk} />
              </Pressable>
            )}
          </View>
        </View>
      </Pressable>
    </MotiView>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.card, padding: 8, ...soft(2) },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.95 },
  photo: { width: "100%", aspectRatio: 1, borderRadius: 14 },
  tag: {
    position: "absolute",
    left: 8,
    top: 8,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.94)",
    justifyContent: "center",
  },
  tagText: { fontFamily: "Jakarta_700", fontSize: 11, color: color.limeText },
  meta: { paddingHorizontal: 4, paddingTop: 10, paddingBottom: 4 },
  name: { fontFamily: "Jakarta_600", fontSize: 14, lineHeight: 19, color: color.text, minHeight: 38 },
  vendor: { fontFamily: "Jakarta_400", fontSize: 12, color: color.textMuted, marginTop: 3 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8, gap: 6 },
  price: { flex: 1, fontFamily: "Fredoka_600", fontSize: 17, color: color.ink },
  add: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
});
