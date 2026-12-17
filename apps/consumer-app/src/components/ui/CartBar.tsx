import React from "react";
import { Text, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView, AnimatePresence } from "moti";
import { useCart } from "../../lib/cart-context";
import { useNav } from "../../navigation/nav-context";
import { formatKobo } from "../../lib/order-status";
import { color, soft } from "../../theme/tokens";

/** Floats at the bottom of browsing screens once the cart has something in it. */
export function CartBar() {
  const { count, subtotalKobo } = useCart();
  const { push } = useNav();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[s.layer, { bottom: Math.max(insets.bottom, 12) + 8 }]}>
      <AnimatePresence>
        {count > 0 && (
          <MotiView
            from={{ translateY: 90, opacity: 0 }}
            animate={{ translateY: 0, opacity: 1 }}
            exit={{ translateY: 90, opacity: 0 }}
            transition={{ type: "timing", duration: 300 }}
          >
            <Pressable
              onPress={() => push("cart")}
              accessibilityRole="button"
              accessibilityLabel={`View cart, ${count} items, ${formatKobo(subtotalKobo)}`}
              style={({ pressed }) => [s.bar, pressed && { opacity: 0.92 }]}
            >
              <Text style={s.label}>
                View cart · {count} item{count === 1 ? "" : "s"}
              </Text>
              <View style={s.total}>
                <Text style={s.totalText} numberOfLines={1} adjustsFontSizeToFit>
                  {formatKobo(subtotalKobo)}
                </Text>
              </View>
            </Pressable>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

/** Bottom padding a scrolling screen needs so the bar never hides content. */
export const CART_BAR_SPACE = 100;

const s = StyleSheet.create({
  layer: { position: "absolute", left: 20, right: 20 },
  bar: {
    height: 60,
    borderRadius: 20,
    backgroundColor: color.ink,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 20,
    paddingRight: 8,
    ...soft(6),
  },
  label: { fontFamily: "Jakarta_600", fontSize: 15, color: color.onInk },
  total: { height: 44, paddingHorizontal: 14, borderRadius: 14, backgroundColor: color.lime, justifyContent: "center", maxWidth: "55%" },
  totalText: { fontFamily: "Fredoka_600", fontSize: 16, color: color.ink },
});
