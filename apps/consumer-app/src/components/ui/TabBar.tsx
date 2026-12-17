import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { useNav, ScreenName } from "../../navigation/nav-context";
import { useCart } from "../../lib/cart-context";
import { color, soft } from "../../theme/tokens";

const TABS: {
  name: ScreenName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconOn: keyof typeof Ionicons.glyphMap;
}[] = [
  { name: "home", label: "Home", icon: "home-outline", iconOn: "home" },
  { name: "markets", label: "Markets", icon: "storefront-outline", iconOn: "storefront" },
  { name: "orders", label: "Orders", icon: "receipt-outline", iconOn: "receipt" },
  { name: "cart", label: "Cart", icon: "bag-handle-outline", iconOn: "bag-handle" },
  { name: "profile", label: "Me", icon: "person-outline", iconOn: "person" },
];

/** Height the bar takes, so scrolling screens can leave room under their content. */
export const TAB_BAR_SPACE = 110;

export function TabBar() {
  const { current, reset } = useNav();
  const { count } = useCart();
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[s.layer, { bottom: Math.max(insets.bottom, 12) + 4 }]}>
      <View style={s.bar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = current.name === t.name;
          return (
            <Pressable
              key={t.name}
              onPress={() => !on && reset(t.name)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.name === "cart" && count > 0 ? `Cart, ${count} items` : t.label}
              style={s.item}
              android_ripple={{ color: color.limeSoft, borderless: true, radius: 32 }}
            >
              <MotiView
                animate={{ backgroundColor: on ? color.limeSoft : "rgba(238,247,224,0)", scale: on ? 1 : 0.96 }}
                transition={{ type: "timing", duration: 220 }}
                style={s.pill}
              >
                <Ionicons name={on ? t.iconOn : t.icon} size={21} color={on ? color.ink : color.textMuted} />
                {t.name === "cart" && count > 0 && (
                  <View style={s.badge}>
                    <Text style={s.badgeText}>{count > 99 ? "99+" : count}</Text>
                  </View>
                )}
              </MotiView>
              <Text style={[s.label, on && s.labelOn]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  layer: { position: "absolute", left: 16, right: 16 },
  bar: {
    height: 68,
    borderRadius: 24,
    backgroundColor: color.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    ...soft(5),
  },
  item: { alignItems: "center", gap: 2, minWidth: 56, paddingVertical: 4 },
  pill: { width: 46, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  label: { fontFamily: "Jakarta_600", fontSize: 11, color: color.textMuted },
  labelOn: { fontFamily: "Jakarta_700", color: color.ink },
  badge: {
    position: "absolute",
    top: -3,
    right: 2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: "Jakarta_700", fontSize: 10, color: color.ink },
});
